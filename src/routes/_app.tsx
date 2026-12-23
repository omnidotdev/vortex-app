import {
  SessionRecoveryNotice,
  accountUrl,
  useIdentitySync,
} from "@omnidotdev/providers/react";
import { createLowercaseRedirect } from "@omnidotdev/providers/seo";
import { Button, buttonVariants } from "@omnidotdev/thornberry/button";
import { LogoLockup } from "@omnidotdev/thornberry/logo-lockup";
import {
  SheetBackdrop,
  SheetCloseTrigger,
  SheetContent,
  SheetPortal,
  SheetPositioner,
  SheetRoot,
  SheetTrigger,
} from "@omnidotdev/thornberry/sheet";
import {
  Link,
  Outlet,
  createFileRoute,
  notFound,
  redirect,
  useMatches,
  useParams,
  useRouter,
} from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  ExternalLink,
  LogOut,
  Menu,
  MessageSquare,
  Tag,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RiDiscordLine as DiscordIcon } from "react-icons/ri";

import WorkspaceSwitcher from "@/components/layout/WorkspaceSwitcher";
import { followSignOut, followSwitch } from "@/lib/auth/followIdentity";
import signOut from "@/lib/auth/signOut";
import switchAccount from "@/lib/auth/switchAccount";
import app from "@/lib/config/app.config";
import { ACCOUNT_URL } from "@/lib/config/env.config";
import { isWorkspaceHandle } from "@/lib/workspace/handle";
import { EventsProvider } from "@/providers/EventsProvider";
import SidebarProvider from "@/providers/SidebarProvider";
import { getOrganizationBySlug } from "@/server/functions/organizations";
import { getSidebarState } from "@/server/functions/sidebar";

import type { OrganizationClaim } from "@/lib/auth/getAuth";

// Noop provider for client-side (main @omnidotdev/providers entry requires Node.js)
const eventsProvider = {
  async emit() {
    return {
      eventId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
  },
};

// pages here sit under `/@{workspaceSlug}` (or `/workspaces`), so segment 0 is
// the handle: `/@Acme/workflows` moves to `/@acme/workflows` for good
const toLowercase = createLowercaseRedirect({ redirect });

export const Route = createFileRoute("/_app")({
  loader: async () => await getSidebarState(),
  beforeLoad: async ({ params, context: { session }, location }) => {
    toLowercase({ location });

    // If no session at all, redirect to landing, keeping the page asked for
    // (an email link, say) through sign-in
    if (!session?.user) {
      throw redirect({ to: "/", search: { redirect: location.href } });
    }

    // If user exists but rowId is missing, the session may be freshly created
    // (OAuth callback just completed) and getAuth hasn't enriched it yet
    // Redirect to landing without signing out so the next navigation can
    // retry enrichment. The landing page handles zombie sessions after
    // the initial grace period
    if (!session.user.rowId) {
      throw redirect({ to: "/" });
    }

    const { workspaceSlug } = params as { workspaceSlug?: string };

    // A sign-in Omni ended carries no workspaces, so skip the lookup (which
    // would report the workspace missing) and let the layout restore it
    const needsSignIn =
      session.authStatus === "ended" || session.authStatus === "degraded";

    if (!workspaceSlug || needsSignIn) {
      return { organizationId: undefined };
    }

    // workspaceSlug in the URL is the org slug from JWT claims
    const orgFromClaim = session?.organizations?.find((org) =>
      isWorkspaceHandle(org.slug, workspaceSlug),
    );

    if (orgFromClaim) {
      return { organizationId: orgFromClaim.id, organization: orgFromClaim };
    }

    // A just-created workspace is not yet in the JWT claims (they only refresh
    // on the next token exchange), so fall back to a live Gatekeeper lookup so
    // the standalone create flow can land the user in the new workspace
    // immediately. Skipped once the org is present in claims.
    const fallbackOrg = await getOrganizationBySlug({
      data: { slug: workspaceSlug },
    });

    if (!fallbackOrg) throw notFound();

    const organization: OrganizationClaim = {
      id: fallbackOrg.id,
      name: fallbackOrg.name,
      slug: fallbackOrg.slug,
      logo: fallbackOrg.logo,
      type: fallbackOrg.type,
      roles: [],
      teams: [],
    };

    return { organizationId: organization.id, organization };
  },
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <div className="text-center">
        <div className="mb-6 text-6xl">{"\uD83C\uDF2A\uFE0F"}</div>
        <h1 className="font-bold text-2xl text-foreground">
          Workspace Not Found
        </h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          The workspace you're looking for doesn't exist or you don't have
          access.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-lg border border-border bg-card px-4 py-2 font-medium text-foreground text-sm transition-colors hover:bg-accent"
          >
            Go back
          </button>
          <a
            href="/workspaces"
            className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
          >
            Go to workspaces
          </a>
        </div>
      </div>
    </div>
  ),
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const loaderData = Route.useLoaderData();
  const { session, authBaseUrl } = Route.useRouteContext();
  const router = useRouter();

  // Stay signed in as the same account as Omni (follow a switch or sign-out
  // made in another app), and restore a sign-in Omni ended, once across every
  // tab so tabs never race each other's sign-in
  const { recovery, signInAgain } = useIdentitySync({
    authBaseUrl,
    subject: session?.user?.identityProviderId,
    authStatus: session?.authStatus,
    idpSessionHash: session?.idpSessionHash,
    onSignedOut: followSignOut,
    onSwitched: followSwitch,
    recheck: () => router.invalidate(),
  });

  // Hide AppSidebar when in workflow editor (it has its own sidebar)
  const matches = useMatches();
  const isWorkflowEditor = matches.some((match) =>
    match.routeId.includes("/workflows/$workflowId"),
  );

  // Guard against undefined loader data during hydration race
  if (!loaderData) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const { defaultOpen, sidebarWidth } = loaderData;

  return (
    <EventsProvider provider={eventsProvider}>
      <SidebarProvider defaultOpen={defaultOpen} defaultWidth={sidebarWidth}>
        <div className="flex h-dvh w-full flex-col lg:flex-row">
          {/* Mobile header - hidden in workflow editor and on lg+ */}
          {!isWorkflowEditor && <MobileHeader />}

          {/* Desktop sidebar - hidden in workflow editor */}
          {!isWorkflowEditor && <AppSidebar />}

          {/* Main content */}
          <main className="min-w-0 flex-1 overflow-auto">
            {recovery === "idle" ? (
              <Outlet />
            ) : (
              // A sign-in that ended shows a short wait while it is restored,
              // or a "Sign in again" prompt, never empty pages
              <SessionRecoveryNotice
                recovery={recovery}
                onSignIn={signInAgain}
                className="mx-auto flex flex-col items-center gap-3 px-4 py-24 text-center"
                titleClassName="text-xl font-semibold"
                textClassName="text-muted-foreground text-sm"
                buttonClassName={buttonVariants({ className: "mt-2" })}
              />
            )}
          </main>
        </div>
      </SidebarProvider>
    </EventsProvider>
  );
}

/**
 * Mobile header with sidebar trigger for smaller viewports.
 */
function MobileHeader() {
  const { session } = Route.useRouteContext();
  const params = useParams({ strict: false });
  const workspaceSlug = (params as { workspaceSlug?: string }).workspaceSlug;
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the drawer when the window widens to the desktop sidebar, so its
  // page scroll lock never outlives the drawer it belongs to
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = () => desktop.matches && setMenuOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b px-4 lg:hidden">
      <Link
        to="/workspaces"
        className="flex items-center gap-2 hover:opacity-80"
      >
        {/* Mark defaults to the synced catalog logo at /brand/mark.svg (`bun brand:sync`) */}
        <LogoLockup name="Vortex" />
        <span className="rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary text-xs dark:text-primary-300">
          Early Access
        </span>
      </Link>

      {/* The shared sheet portals out of the header, locks the page behind
          it, and scrolls its own content when the nav overflows the screen */}
      <SheetRoot open={menuOpen} onOpenChange={({ open }) => setMenuOpen(open)}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetPortal>
          <SheetBackdrop className="lg:hidden" />
          <SheetPositioner>
            <SheetContent side="right" className="w-64 shadow-lg lg:hidden">
              <div className="flex h-full flex-col">
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b px-4 py-4">
                  <Link
                    to="/workspaces"
                    className="flex min-w-0 items-center gap-2 hover:opacity-80"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LogoLockup name="Vortex" />
                    <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary text-xs dark:text-primary-300">
                      Early Access
                    </span>
                  </Link>
                  <SheetCloseTrigger className="shrink-0" />
                </div>

                {/* Navigation */}
                <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
                  <Link
                    to="/workspaces"
                    className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                    activeProps={{ className: "bg-accent" }}
                    onClick={() => setMenuOpen(false)}
                  >
                    Workspaces
                  </Link>

                  {/* Workspace-specific navigation */}
                  {workspaceSlug && (
                    <>
                      <div className="pt-4 pb-2">
                        <WorkspaceSwitcher
                          onNavigate={() => setMenuOpen(false)}
                        />
                      </div>
                      <Link
                        to="/@{$workspaceSlug}"
                        params={{ workspaceSlug }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeOptions={{ exact: true }}
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/workflows"
                        params={{ workspaceSlug }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        Workflows
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/integrations"
                        params={{ workspaceSlug }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        Integrations
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/events"
                        params={{ workspaceSlug }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        Events
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/plugins"
                        params={{ workspaceSlug }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        Plugins
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/dlq"
                        params={{ workspaceSlug }}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        <AlertTriangle className="h-4 w-4" />
                        Dead Letter Queue
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/monitoring"
                        params={{ workspaceSlug }}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        <Activity className="h-4 w-4" />
                        Monitoring
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/~/members"
                        params={{ workspaceSlug }}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        <Users className="h-4 w-4" />
                        Members
                      </Link>
                      <Link
                        to="/@{$workspaceSlug}/~/settings"
                        params={{ workspaceSlug }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                        activeProps={{ className: "bg-accent" }}
                        onClick={() => setMenuOpen(false)}
                      >
                        Settings
                      </Link>
                    </>
                  )}
                </nav>

                {/* Omni Links */}
                <div className="shrink-0 space-y-1 border-t p-4">
                  <Link
                    to="/pricing"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Tag className="h-4 w-4" />
                    Pricing
                  </Link>
                  <a
                    href={app.links.docs}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
                  >
                    <BookOpen className="h-4 w-4" />
                    Docs
                  </a>
                  <a
                    href={app.links.feedback}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Provide Feedback
                  </a>
                  <a
                    href={app.organization.discord}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
                  >
                    <DiscordIcon className="h-4 w-4" />
                    Join Omni Discord
                  </a>
                </div>

                {/* User */}
                <div className="shrink-0 border-t p-4">
                  <div className="flex items-center gap-3">
                    {session?.user?.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        className="h-8 w-8 rounded-full"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-medium text-sm">
                        {session?.user?.name?.charAt(0) || "U"}
                      </div>
                    )}
                    <div className="flex-1 truncate">
                      <p className="truncate font-medium text-sm">
                        {session?.user?.name || "User"}
                      </p>
                      <p className="truncate text-muted-foreground text-xs">
                        {session?.user?.email}
                      </p>
                    </div>
                  </div>
                  {ACCOUNT_URL && (
                    <a
                      href={accountUrl(ACCOUNT_URL, {
                        loginHint: session?.user?.identityProviderId,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex w-full items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Manage account
                    </a>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3 w-full justify-start text-muted-foreground"
                    onClick={() => void switchAccount()}
                  >
                    <ArrowLeftRight className="mr-2 h-4 w-4" />
                    Switch account
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3 w-full justify-start text-muted-foreground"
                    onClick={signOut}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </div>
            </SheetContent>
          </SheetPositioner>
        </SheetPortal>
      </SheetRoot>
    </header>
  );
}

/**
 * Application sidebar for authenticated users.
 */
function AppSidebar() {
  const { session } = Route.useRouteContext();
  const params = useParams({ strict: false });
  const workspaceSlug = (params as { workspaceSlug?: string }).workspaceSlug;

  return (
    <aside className="hidden w-64 overflow-y-auto overscroll-contain border-r bg-background lg:block">
      <div className="flex min-h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center border-b px-4">
          <Link
            to="/workspaces"
            className="flex items-center gap-2 hover:opacity-80"
          >
            <LogoLockup name="Vortex" />
            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-medium text-primary text-xs dark:text-primary-300">
              Early Access
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          <Link
            to="/workspaces"
            className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
            activeProps={{ className: "bg-accent" }}
          >
            Workspaces
          </Link>

          {/* Workspace-specific navigation */}
          {workspaceSlug && (
            <>
              <div className="pt-4 pb-2">
                <WorkspaceSwitcher />
              </div>
              <Link
                to="/@{$workspaceSlug}"
                params={{ workspaceSlug }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeOptions={{ exact: true }}
                activeProps={{ className: "bg-accent" }}
              >
                Dashboard
              </Link>
              <Link
                to="/@{$workspaceSlug}/workflows"
                params={{ workspaceSlug }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                Workflows
              </Link>
              <Link
                to="/@{$workspaceSlug}/integrations"
                params={{ workspaceSlug }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                Integrations
              </Link>
              <Link
                to="/@{$workspaceSlug}/events"
                params={{ workspaceSlug }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                Events
              </Link>
              <Link
                to="/@{$workspaceSlug}/plugins"
                params={{ workspaceSlug }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                Plugins
              </Link>
              <Link
                to="/@{$workspaceSlug}/dlq"
                params={{ workspaceSlug }}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                <AlertTriangle className="h-4 w-4" />
                Dead Letter Queue
              </Link>
              <Link
                to="/@{$workspaceSlug}/monitoring"
                params={{ workspaceSlug }}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                <Activity className="h-4 w-4" />
                Monitoring
              </Link>
              <Link
                to="/@{$workspaceSlug}/~/members"
                params={{ workspaceSlug }}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                <Users className="h-4 w-4" />
                Members
              </Link>

              <Link
                to="/@{$workspaceSlug}/~/settings"
                params={{ workspaceSlug }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-accent"
                activeProps={{ className: "bg-accent" }}
              >
                Settings
              </Link>
            </>
          )}
        </nav>

        {/* Omni Links */}
        <div className="space-y-1 border-t p-4">
          <Link
            to="/pricing"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
          >
            <Tag className="h-4 w-4" />
            Pricing
          </Link>
          <a
            href={app.links.docs}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
          >
            <BookOpen className="h-4 w-4" />
            Docs
          </a>
          <a
            href={app.links.feedback}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
          >
            <MessageSquare className="h-4 w-4" />
            Provide Feedback
          </a>
          <a
            href={app.organization.discord}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
          >
            <DiscordIcon className="h-4 w-4" />
            Join Omni Discord
          </a>
        </div>

        {/* User */}
        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="h-8 w-8 rounded-full"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-medium text-sm">
                {session?.user?.name?.charAt(0) || "U"}
              </div>
            )}
            <div className="flex-1 truncate">
              <p className="truncate font-medium text-sm">
                {session?.user?.name || "User"}
              </p>
              <p className="truncate text-muted-foreground text-xs">
                {session?.user?.email}
              </p>
            </div>
          </div>
          {ACCOUNT_URL && (
            <a
              href={accountUrl(ACCOUNT_URL, {
                loginHint: session?.user?.identityProviderId,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-full items-center gap-2 rounded-md px-3 py-2 text-muted-foreground text-sm hover:bg-accent hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" />
              Manage account
            </a>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full justify-start text-muted-foreground"
            onClick={() => void switchAccount()}
          >
            <ArrowLeftRight className="mr-2 h-4 w-4" />
            Switch account
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full justify-start text-muted-foreground"
            onClick={signOut}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </aside>
  );
}

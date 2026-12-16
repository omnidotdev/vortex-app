import { useSessionRefresh } from "@omnidotdev/providers/react";
import { AppUpdateNotice } from "@omnidotdev/thornberry/app-update";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";

import CommandPalette from "@/components/CommandPalette";
import { NotFound } from "@/components/layout";
import app from "@/lib/config/app.config";
import { BASE_URL, isDevEnv } from "@/lib/config/env.config";
import { fetchMaintenanceMode } from "@/lib/providers";
import appCss from "@/lib/styles/globals.css?url";
import createMetaTags from "@/lib/util/createMetaTags";
import ThemeProvider from "@/providers/ThemeProvider";
import { fetchSession } from "@/server/functions/auth";
import { getTheme } from "@/server/functions/theme";

import type { QueryClient } from "@tanstack/react-query";
import type { ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { ClientSession } from "@/lib/auth/clientSession";
import type { Theme } from "@/providers/ThemeProvider";

/**
 * Fetch session and maintenance mode flag in a single server function.
 */
const fetchSessionAndMaintenanceMode = createServerFn({
  method: "GET",
}).handler(async () => {
  let session = null;
  let authDegraded = false;
  let authBaseUrl: string | undefined;
  let isMaintenanceMode = false;

  try {
    const result = await fetchSession();
    session = result.session;
    authDegraded = result.authDegraded;
    authBaseUrl = result.authBaseUrl;
    if (session?.user && !session.user.rowId) {
      console.warn("[root] Session has user but no rowId", {
        email: session.user.email,
        id: session.user.id,
      });
    }
  } catch (err) {
    console.error("[root] Failed to fetch session:", err);
  }

  try {
    const result = await fetchMaintenanceMode();
    isMaintenanceMode = result.isMaintenanceMode;
  } catch (err) {
    console.error("[root] Failed to fetch maintenance mode:", err);
  }

  return { session, authDegraded, authBaseUrl, isMaintenanceMode };
});

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  session: ClientSession | null;
  authDegraded: boolean;
  authBaseUrl?: string;
  isMaintenanceMode: boolean;
}>()({
  beforeLoad: async () => {
    const { session, authDegraded, authBaseUrl, isMaintenanceMode } =
      await fetchSessionAndMaintenanceMode();

    // Skip auth when maintenance page is shown
    if (isMaintenanceMode)
      return { session: null, authDegraded: false, isMaintenanceMode };

    return { session, authDegraded, authBaseUrl, isMaintenanceMode };
  },
  loader: () => getTheme(),
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      ...createMetaTags(),
    ],
    links: [
      // Icons come from the synced catalog brand kit (`bun brand:sync`)
      { rel: "icon", type: "image/svg+xml", href: "/brand/mark.svg" },
      // .ico fallback for surfaces that don't read SVG favicons (link previews, iMessage)
      { rel: "icon", href: "/brand/favicon.ico", sizes: "any" },
      { rel: "apple-touch-icon", href: "/brand/apple-touch-icon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "canonical", href: BASE_URL },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: app.name,
          url: BASE_URL,
          description: app.description,
        }),
      },
    ],
  }),
  errorComponent: ErrorComponent,
  // Render 404s in-shell: a thrown `notFound()` renders here inside RootDocument
  // (globals + layout), not as a bare unstyled page. Pairs with the router's
  // `defaultNotFoundComponent` for unmatched routes.
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
});

function ErrorComponent({ error }: ErrorComponentProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <RootDocument theme="system">
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
        <div className="text-center">
          <div className="mb-6 text-6xl">🌪️</div>
          <h1 className="font-bold text-2xl text-destructive">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-muted-foreground">
            An unexpected error occurred. Please try again or return to the home
            page.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg border border-border bg-card px-4 py-2 font-medium text-foreground text-sm transition-colors hover:bg-accent"
            >
              Try again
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
    </RootDocument>
  );
}

function MaintenancePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-slate-900 to-slate-800 p-8 text-white">
      <div className="text-center">
        <div className="mb-6 text-9xl">🌪️</div>
        <h1 className="mb-4 font-bold text-4xl">Caught in a Whirlwind</h1>
        <p className="max-w-md text-lg text-slate-300">
          We're spinning up some improvements. Vortex will be back shortly.
        </p>
      </div>
    </div>
  );
}

function RootComponent() {
  const theme = Route.useLoaderData();
  const { isMaintenanceMode } = Route.useRouteContext();

  // Keep the OAuth access token fresh by periodically calling
  // `fetchSession` which runs `ensureFreshAccessToken` server-side
  useSessionRefresh(fetchSession);

  if (isMaintenanceMode) {
    return (
      <RootDocument theme={theme}>
        <MaintenancePage />
      </RootDocument>
    );
  }

  return (
    <RootDocument theme={theme}>
      <Outlet />
    </RootDocument>
  );
}

/**
 * Toaster wrapper that avoids hydration mismatch. Sonner renders
 * browser-dependent attributes (theme, dir, viewport styles) that
 * differ between server and client. Deferring the entire Toaster to
 * a post-hydration effect keeps server and client HTML identical.
 * Toasts are only triggered by user interaction so nothing is lost.
 */
function ThemedToaster({ theme }: { theme: Theme }) {
  const [mounted, setMounted] = useState(false);
  const [resolved, setResolved] = useState<"light" | "dark">("light");

  // Skip rendering on the server and during the first client render
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (theme !== "system") {
      setResolved(theme);
      return;
    }

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    setResolved(mql.matches ? "dark" : "light");

    const handler = (e: MediaQueryListEvent) =>
      setResolved(e.matches ? "dark" : "light");
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [theme, mounted]);

  if (!mounted) return null;

  return (
    <Toaster
      theme={resolved}
      position="bottom-right"
      duration={3000}
      richColors
    />
  );
}

function RootDocument({
  children,
  theme,
}: Readonly<{ children: ReactNode; theme: Theme }>) {
  return (
    <html lang="en" className={theme} suppressHydrationWarning>
      <head suppressHydrationWarning>
        <HeadContent />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ThemeProvider theme={theme}>
          <CommandPalette />
          {children}
          <ThemedToaster theme={theme} />
          {/* Pick up a new deploy in a tab left open across it */}
          <AppUpdateNotice
            product="Vortex"
            build={import.meta.env.VITE_BUILD_ID}
          />
        </ThemeProvider>

        {/* dev tools (only included in development) */}
        {isDevEnv && (
          <TanStackDevtools
            config={{
              position: "bottom-left",
              defaultOpen: false,
            }}
            plugins={[
              {
                name: "Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
              {
                name: "Query",
                render: <ReactQueryDevtoolsPanel />,
              },
            ]}
          />
        )}

        <Scripts />
      </body>
    </html>
  );
}

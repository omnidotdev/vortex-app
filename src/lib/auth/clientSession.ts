import type { AuthStatus } from "@omnidotdev/providers/auth";
import type { GetAuthSession, OrganizationClaim } from "@/lib/auth/getAuth";

/**
 * Session shape sent to the browser. Built field by field instead of spreading
 * the Better Auth result, which carries the session token (the httpOnly cookie
 * value) plus the client IP and user agent, none of which the client may see
 */
export type ClientSession = {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    rowId?: string;
    /** The identity provider subject, which account hub links carry as a login hint */
    identityProviderId?: string | null;
  };
  accessToken?: string;
  organizations: OrganizationClaim[];
  /** How the identity provider judges the sign-in (see `useIdentitySync`) */
  authStatus?: AuthStatus;
  /** Fingerprint of the identity provider session the sign-in belongs to */
  idpSessionHash?: string;
};

/**
 * Reduce a server-side auth session to the fields the client reads
 */
export const toClientSession = (
  session: GetAuthSession | null,
): ClientSession | null => {
  if (!session) return null;

  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image,
      rowId: session.user.rowId,
      identityProviderId: session.user.identityProviderId ?? null,
    },
    accessToken: session.accessToken,
    organizations: session.organizations,
    // `ended` once the identity provider refuses the access token (e.g. after
    // signing out elsewhere), so the browser restores the sign-in once across
    // tabs instead of showing no workspaces
    authStatus: session.authStatus,
    idpSessionHash: session.idpSessionHash,
  };
};

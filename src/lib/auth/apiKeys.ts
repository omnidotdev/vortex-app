/** Shape of one key from Gatekeeper's API key list endpoint */
export interface ListedApiKey {
  id: string;
  name: string;
  start: string;
  prefix: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
  lastRequest: string | null;
  metadata: Record<string, unknown> | string | null;
}

/**
 * App routes the browser calls, mapped to the Gatekeeper API key plugin
 * routes they proxy to. Gatekeeper serves Better Auth at its root (basePath
 * "/"), so the plugin lives at `/api-key/*`, not under this app's `/api/auth`
 */
export const GATEKEEPER_API_KEY_ROUTES: Readonly<Record<string, string>> = {
  "/api/auth/api-key/create": "/api-key/create",
  "/api/auth/api-key/list": "/api-key/list",
  "/api/auth/api-key/delete": "/api-key/delete",
};

/**
 * Read the key list from Gatekeeper's list response. The plugin returns
 * `{ apiKeys, total }`; a bare array (the older shape) is still accepted
 */
export const parseListedApiKeys = (data: unknown): ListedApiKey[] => {
  if (Array.isArray(data)) return data as ListedApiKey[];
  const apiKeys = (data as { apiKeys?: unknown } | null)?.apiKeys;

  return Array.isArray(apiKeys) ? (apiKeys as ListedApiKey[]) : [];
};

/**
 * Whether a key was created for the given organization. Metadata arrives as
 * an object, or as a JSON string from keys stored before the plugin parsed it
 */
export const isOrganizationKey = (
  key: ListedApiKey,
  organizationId: string,
): boolean => {
  let { metadata } = key;
  if (typeof metadata === "string") {
    try {
      metadata = JSON.parse(metadata) as Record<string, unknown>;
    } catch {
      return false;
    }
  }

  return metadata?.organizationId === organizationId;
};

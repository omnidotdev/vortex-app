import { API_BASE_URL } from "@/lib/config/env.config";

/**
 * The image source for an integration's `iconUrl`. Featured integrations carry
 * a path to an icon the Vortex API serves itself (`/integration-icons/...`),
 * resolved against the API's URL; catalog integrations and older saved
 * workflows carry an absolute URL, used as is
 */
export const iconSrc = (
  iconUrl: string,
  apiBaseUrl: string | undefined = API_BASE_URL,
): string =>
  iconUrl.startsWith("/") && !iconUrl.startsWith("//") && apiBaseUrl
    ? `${apiBaseUrl.replace(/\/+$/, "")}${iconUrl}`
    : iconUrl;

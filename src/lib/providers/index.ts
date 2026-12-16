import { createFlagProvider } from "@omnidotdev/providers/flags";
import { createServerOnlyFn } from "@tanstack/react-start";

import { FLAGS_API_HOST, FLAGS_CLIENT_KEY } from "@/lib/config/env.config";

const flags = createFlagProvider(
  FLAGS_API_HOST
    ? {
        provider: "unleash",
        url: FLAGS_API_HOST,
        apiKey: FLAGS_CLIENT_KEY!,
        appName: "vortex",
      }
    : {},
);

const FLAGS = {
  MAINTENANCE_MODE: "vortex-app-maintenance-mode",
} as const;

/**
 * Fetch the value of the maintenance mode feature flag.
 *
 * Server-only rather than a server function: it is only ever called from
 * inside another server function, so the client never references it and the
 * build leaves it out of the server function manifest, which made every
 * server-side call fail with "Server function info not found".
 */
export const fetchMaintenanceMode = createServerOnlyFn(async () => {
  const isMaintenanceMode = await flags.isEnabled(FLAGS.MAINTENANCE_MODE);
  return { isMaintenanceMode };
});

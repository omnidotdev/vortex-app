import { createFileRoute } from "@tanstack/react-router";

import { GATEKEEPER_API_KEY_ROUTES } from "@/lib/auth/apiKeys";
import auth from "@/lib/auth/auth";
import { proxyToGatekeeper } from "@/lib/auth/gatekeeperProxy";

/**
 * Route requests to Gatekeeper proxy or Better Auth.
 */
const handleAuth = (request: Request): Promise<Response> | Response => {
  const { pathname } = new URL(request.url);

  const gatekeeperPath = GATEKEEPER_API_KEY_ROUTES[pathname];
  if (gatekeeperPath) {
    return proxyToGatekeeper(request, gatekeeperPath);
  }

  return auth.handler(request);
};

/**
 * Auth API route handler.
 * Handles all /api/auth/* requests, proxies api-key paths to
 * Gatekeeper and delegates the rest to Better Auth.
 */
export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => handleAuth(request),
      POST: ({ request }) => handleAuth(request),
    },
  },
});

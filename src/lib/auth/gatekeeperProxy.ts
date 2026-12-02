import { getAuth } from "@/lib/auth/getAuth";
import { SERVER_AUTH_BASE_URL } from "@/lib/config/env.config";

/**
 * Proxy a request to Gatekeeper's Better Auth API, forwarding
 * the user's OAuth access token for authentication.
 * @param request - The incoming app request (its query string is kept)
 * @param gatekeeperPath - The Gatekeeper route, relative to its root
 */
export async function proxyToGatekeeper(
  request: Request,
  gatekeeperPath: string,
): Promise<Response> {
  const session = await getAuth(request);
  if (!session?.accessToken) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Gatekeeper serves Better Auth at its root (basePath "/"), so the app's
  // own `/api/auth` prefix must not be forwarded
  const url = `${SERVER_AUTH_BASE_URL}${gatekeeperPath}${new URL(request.url).search}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${session.accessToken}`,
    Origin: SERVER_AUTH_BASE_URL!,
  };

  const hasBody =
    request.method === "POST" ||
    request.method === "PUT" ||
    request.method === "PATCH";
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const fetchInit: RequestInit = {
      method: request.method,
      headers,
    };

    // Only read and forward the body for methods that support one
    if (hasBody) {
      fetchInit.body = await request.text();
    }

    const res = await fetch(url, fetchInit);

    return new Response(res.body, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[gatekeeperProxy] Failed to proxy request:", err);
    return Response.json(
      { error: "Failed to reach authentication service" },
      { status: 502 },
    );
  }
}

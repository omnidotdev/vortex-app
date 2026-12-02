import { describe, expect, test } from "bun:test";

import {
  GATEKEEPER_API_KEY_ROUTES,
  isOrganizationKey,
  parseListedApiKeys,
} from "./apiKeys";

import type { ListedApiKey } from "./apiKeys";

const key = (metadata: ListedApiKey["metadata"]): ListedApiKey => ({
  id: "key-1",
  name: "ci",
  start: "omni_ab",
  prefix: "omni_",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  expiresAt: null,
  lastRequest: null,
  metadata,
});

describe("GATEKEEPER_API_KEY_ROUTES", () => {
  // Gatekeeper has no /api/auth prefix: the plugin is served at /api-key/*
  test("maps each app route to the Gatekeeper plugin route", () => {
    expect(GATEKEEPER_API_KEY_ROUTES).toEqual({
      "/api/auth/api-key/create": "/api-key/create",
      "/api/auth/api-key/list": "/api-key/list",
      "/api/auth/api-key/delete": "/api-key/delete",
    });
  });
});

describe("parseListedApiKeys", () => {
  test("reads the plugin's { apiKeys, total } response", () => {
    const k = key(null);
    expect(parseListedApiKeys({ apiKeys: [k], total: 1 })).toEqual([k]);
  });

  test("accepts a bare array", () => {
    const k = key(null);
    expect(parseListedApiKeys([k])).toEqual([k]);
  });

  test("returns no keys for an unexpected body", () => {
    expect(parseListedApiKeys(null)).toEqual([]);
    expect(parseListedApiKeys({ error: "nope" })).toEqual([]);
  });
});

describe("isOrganizationKey", () => {
  test("matches object metadata", () => {
    expect(isOrganizationKey(key({ organizationId: "org-1" }), "org-1")).toBe(
      true,
    );
    expect(isOrganizationKey(key({ organizationId: "org-2" }), "org-1")).toBe(
      false,
    );
  });

  test("matches JSON string metadata", () => {
    expect(
      isOrganizationKey(
        key(JSON.stringify({ organizationId: "org-1" })),
        "org-1",
      ),
    ).toBe(true);
  });

  test("rejects missing or malformed metadata", () => {
    expect(isOrganizationKey(key(null), "org-1")).toBe(false);
    expect(isOrganizationKey(key("{not json"), "org-1")).toBe(false);
  });
});

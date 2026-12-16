import { afterAll, describe, expect, mock, test } from "bun:test";

// Module mocks are process-wide in bun, so put the real client back once this
// file is done
const actualAuthClient = { ...(await import("@/lib/auth/authClient")) };

const signInCalls: unknown[] = [];

mock.module("@/lib/auth/authClient", () => ({
  default: {
    signIn: {
      social: async (input: unknown) => {
        signInCalls.push(input);
      },
    },
  },
}));

const { default: switchAccount } = await import("@/lib/auth/switchAccount");

afterAll(() => {
  mock.module("@/lib/auth/authClient", () => actualAuthClient);
});

describe("switchAccount", () => {
  test("opens the Omni account picker and returns to the same page", async () => {
    const { pathname, search } = window.location;

    await switchAccount();

    expect(signInCalls).toEqual([
      {
        provider: "omni",
        callbackURL: `${pathname}${search}`,
        additionalParams: { prompt: "select_account" },
      },
    ]);
  });
});

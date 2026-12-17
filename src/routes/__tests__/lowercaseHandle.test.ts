import { describe, expect, it } from "bun:test";

import { isWorkspaceHandle } from "@/lib/workspace/handle";
import { Route } from "@/routes/_app";

/** Where the signed-in layout's `beforeLoad` sent `href`, or undefined */
const redirectFor = async (
  href: string,
): Promise<{ href?: string; statusCode?: number } | undefined> => {
  try {
    await (
      Route.options.beforeLoad as unknown as (ctx: {
        params: Record<string, string>;
        context: { session: object };
        location: { href: string };
      }) => Promise<unknown>
    )({
      params: {},
      context: { session: { user: { rowId: "user-1" } } },
      location: { href },
    });
    return undefined;
  } catch (error) {
    return (error as { options: { href?: string; statusCode?: number } })
      .options;
  }
};

describe("workspace handle addresses", () => {
  it("move a handle with capitals to its lowercase form for good", async () => {
    expect(await redirectFor("/@Acme/workflows?tab=Active#Top")).toEqual(
      expect.objectContaining({
        href: "/@acme/workflows?tab=Active#Top",
        statusCode: 301,
      }),
    );
  });

  it("keep ids and keys after the handle as sent", async () => {
    expect(await redirectFor("/@ACME/events/Order.Created")).toEqual(
      expect.objectContaining({ href: "/@acme/events/Order.Created" }),
    );
  });

  it("leave a lowercase handle alone", async () => {
    expect(await redirectFor("/@acme/events/Order.Created")).toBeUndefined();
  });
});

describe("isWorkspaceHandle", () => {
  it("matches a stored slug whatever its case", () => {
    expect(isWorkspaceHandle("acme", "acme")).toBe(true);
    expect(isWorkspaceHandle("Old-Handle", "old-handle")).toBe(true);
    expect(isWorkspaceHandle("acme", "acme-2")).toBe(false);
  });
});

import { describe, expect, test } from "bun:test";

import { iconSrc } from "./iconSrc";

describe("iconSrc", () => {
  test("resolves a served icon path against the API URL", () => {
    expect(
      iconSrc("/integration-icons/github.svg", "https://api.vortex.omni.dev/"),
    ).toBe("https://api.vortex.omni.dev/integration-icons/github.svg");
  });

  test("keeps absolute URLs as they are", () => {
    const url = "https://example.com/logo.svg";
    expect(iconSrc(url, "https://api.vortex.omni.dev")).toBe(url);
    expect(iconSrc("//example.com/logo.svg", "https://api")).toBe(
      "//example.com/logo.svg",
    );
  });

  test("leaves a path alone without an API URL", () => {
    expect(iconSrc("/integration-icons/github.svg", undefined)).toBe(
      "/integration-icons/github.svg",
    );
  });
});

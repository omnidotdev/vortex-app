/**
 * The TypeScript SDK package was retired and is not published, so the
 * product description and landing page must not offer it
 */

import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import app from "@/lib/config/app.config";

const landing = readFileSync(
  join(import.meta.dir, "../../../routes/_public/index.tsx"),
  "utf-8",
);

describe("retired SDK copy", () => {
  it("is gone from the app description", () => {
    expect(app.description.toLowerCase()).not.toContain("sdk");
  });

  it("is gone from the landing page", () => {
    expect(landing.toLowerCase()).not.toContain("sdk");
  });
});

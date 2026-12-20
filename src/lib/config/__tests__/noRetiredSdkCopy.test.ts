/**
 * The TypeScript SDK package was retired and is not published, so the
 * product description, landing page, and workflow export must not offer it
 */

import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import app from "@/lib/config/app.config";

const read = (path: string) =>
  readFileSync(join(import.meta.dir, "../../..", path), "utf-8");

const landing = read("routes/_public/index.tsx");
const exportDialog = read("components/workflow/ExportWorkflowDialog.tsx");

describe("retired SDK copy", () => {
  it("is gone from the app description", () => {
    expect(app.description.toLowerCase()).not.toContain("sdk");
  });

  it("is gone from the landing page", () => {
    expect(landing.toLowerCase()).not.toContain("sdk");
  });

  it("is gone from the workflow export, which offers JSON only", () => {
    expect(exportDialog.toLowerCase()).not.toContain("typescript");
    expect(exportDialog).toContain("application/json");
  });
});

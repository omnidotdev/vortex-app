/**
 * The run stream hook must call the app's own stream route. The app has no
 * `/api/v1` routes, so a client path there never connects
 */

import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { runStreamUrl } from "../runEvents";

const read = (path: string) =>
  readFileSync(join(import.meta.dir, "../../..", path), "utf-8");

const routeSource = read("routes/api/runs/$runId/stream.ts");
const hookSource = read("lib/hooks/useWorkflowRunStream.ts");

describe("run stream URL", () => {
  it("points at the app's stream route", () => {
    const routePath = routeSource.match(/createFileRoute\("([^"]+)"\)/)?.[1];

    expect(routePath).toBe("/api/runs/$runId/stream");
    expect(runStreamUrl("run-1")).toBe(
      routePath?.replace("$runId", "run-1") ?? "",
    );
  });

  it("encodes the run id as one path segment", () => {
    expect(runStreamUrl("a/b?c")).toBe("/api/runs/a%2Fb%3Fc/stream");
  });

  it("is what the stream hook fetches", () => {
    expect(hookSource).toContain("fetch(runStreamUrl(id)");
    expect(hookSource).not.toContain("/api/v1/runs");
  });
});

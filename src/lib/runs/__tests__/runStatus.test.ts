import { describe, expect, it } from "bun:test";

import {
  RUN_STATUSES,
  isLiveRunStatus,
  isTerminalRunStatus,
  runStreamAction,
} from "../runStatus";

describe("run statuses", () => {
  it("knows the waiting status", () => {
    expect(RUN_STATUSES).toContain("waiting");
  });

  it("treats a waiting run as in progress, not finished", () => {
    expect(isLiveRunStatus("waiting")).toBe(true);
    expect(isTerminalRunStatus("waiting")).toBe(false);
  });

  it("streams pending and running runs", () => {
    expect(isLiveRunStatus("pending")).toBe(true);
    expect(isLiveRunStatus("running")).toBe(true);
  });

  it("does not stream finished or unknown runs", () => {
    for (const status of ["completed", "failed", "cancelled", "bogus"]) {
      expect(isLiveRunStatus(status)).toBe(false);
    }
  });
});

describe("runStreamAction", () => {
  it("reconnects when the stream hits its time cap", () => {
    expect(runStreamAction({ timeout: true })).toBe("reconnect");
  });

  it("closes on the done signal", () => {
    expect(runStreamAction({ status: "completed", done: true })).toBe("close");
  });

  it("closes when a run update shows the run finished", () => {
    expect(runStreamAction({ rowId: "run-1", status: "failed" })).toBe("close");
  });

  it("keeps a waiting run's stream open", () => {
    expect(runStreamAction({ rowId: "run-1", status: "waiting" })).toBe(
      "continue",
    );
  });

  it("stops on an error", () => {
    expect(runStreamAction({ error: "Stream connection lost" })).toBe("error");
  });
});

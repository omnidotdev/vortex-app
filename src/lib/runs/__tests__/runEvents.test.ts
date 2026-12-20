import { describe, expect, it } from "bun:test";

import {
  ACTIVE_POLL_INTERVAL_MS,
  MAX_RUN_EVENTS,
  WAITING_POLL_INTERVAL_MS,
  appendRunEvent,
  runPollIntervalMs,
} from "../runEvents";

import type { RunStreamMessage } from "../runStatus";

const waitingRun = (
  stepStatus = "running",
): RunStreamMessage & {
  workflowStepLogs: { nodes: { stepId: string; status: string }[] };
} => ({
  rowId: "run-1",
  status: "waiting",
  workflowStepLogs: { nodes: [{ stepId: "collect", status: stepStatus }] },
});

describe("appendRunEvent", () => {
  it("adds a run update", () => {
    expect(appendRunEvent([], waitingRun())).toHaveLength(1);
  });

  it("ignores a resend of the same run state", () => {
    const events = appendRunEvent([], waitingRun());
    const next = appendRunEvent(events, waitingRun());
    expect(next).toBe(events);
  });

  it("adds an update once the run state changes", () => {
    const events = appendRunEvent([], waitingRun());
    const next = appendRunEvent(events, waitingRun("completed"));
    expect(next).toHaveLength(2);
  });

  it("does not log a stream time cap notice", () => {
    const events: RunStreamMessage[] = appendRunEvent([], waitingRun());
    expect(appendRunEvent(events, { timeout: true })).toBe(events);
  });

  it("keeps a waiting run's log flat across hours of polls and reconnects", () => {
    // Two hours of 500ms polls of an unchanged run, with a reconnect (time
    // cap notice, then the run again) every 5 minutes
    let events: RunStreamMessage[] = [];
    for (let poll = 0; poll < 14_400; poll++) {
      if (poll % 600 === 0) events = appendRunEvent(events, { timeout: true });
      events = appendRunEvent(events, waitingRun());
    }
    expect(events).toHaveLength(1);
  });

  it("caps the log, dropping the oldest events", () => {
    let events: RunStreamMessage[] = [];
    for (let i = 0; i < MAX_RUN_EVENTS + 50; i++) {
      events = appendRunEvent(events, { type: "step.log", data: i });
    }
    expect(events).toHaveLength(MAX_RUN_EVENTS);
    expect(events[0]?.data).toBe(50);
    expect(events.at(-1)?.data).toBe(MAX_RUN_EVENTS + 49);
  });
});

describe("runPollIntervalMs", () => {
  it("polls a waiting run slowly", () => {
    expect(runPollIntervalMs("waiting")).toBe(WAITING_POLL_INTERVAL_MS);
    expect(WAITING_POLL_INTERVAL_MS).toBeGreaterThan(ACTIVE_POLL_INTERVAL_MS);
  });

  it("polls a pending or running run quickly", () => {
    expect(runPollIntervalMs("pending")).toBe(ACTIVE_POLL_INTERVAL_MS);
    expect(runPollIntervalMs("running")).toBe(ACTIVE_POLL_INTERVAL_MS);
  });
});

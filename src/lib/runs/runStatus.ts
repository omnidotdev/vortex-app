/**
 * Workflow run statuses and the stream rules that follow from them.
 *
 * A `waiting` run is parked on a collect step until its events arrive or the
 * step times out. It is still in progress, so it keeps its live updates
 */

export const RUN_STATUSES = [
  "pending",
  "running",
  "waiting",
  "completed",
  "failed",
  "cancelled",
] as const;

export type RunStatus = (typeof RUN_STATUSES)[number];

const TERMINAL_RUN_STATUSES: ReadonlySet<string> = new Set([
  "completed",
  "failed",
  "cancelled",
]);

/** Whether a run has finished and will not change again */
export const isTerminalRunStatus = (status: string): boolean =>
  TERMINAL_RUN_STATUSES.has(status);

/** Whether a run is still in progress, so its live updates are streamed */
export const isLiveRunStatus = (status: string): boolean =>
  RUN_STATUSES.includes(status as RunStatus) && !isTerminalRunStatus(status);

/** A single parsed SSE message from a run stream */
export type RunStreamMessage = {
  type?: string;
  data?: unknown;
  status?: string;
  done?: boolean;
  timeout?: boolean;
  error?: string;
  rowId?: string;
};

/** What the stream reader does after a message */
export type RunStreamAction = "continue" | "close" | "reconnect" | "error";

/**
 * Decide what to do after a stream message. A stream ends at its time cap
 * while the run is still in progress (a waiting run can wait for hours), so a
 * timeout reconnects instead of failing
 */
export const runStreamAction = (message: RunStreamMessage): RunStreamAction => {
  if (message.error) return "error";
  if (message.done) return "close";
  if (message.timeout) return "reconnect";
  if (
    message.rowId &&
    typeof message.status === "string" &&
    isTerminalRunStatus(message.status)
  )
    return "close";
  return "continue";
};

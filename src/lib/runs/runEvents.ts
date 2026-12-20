/**
 * Live run event log rules shared by the run stream route and hook.
 *
 * The stream polls the run and sends it again and again. A waiting run can
 * sit on a collect step for hours, so the log keeps only changes, holds a
 * bounded number of rows, and the route polls slowly while the run waits
 */

import type { RunStreamMessage } from "./runStatus";

/**
 * Same-origin URL of the app's run stream route (`routes/api/runs/$runId/stream`).
 * The API serves its own stream under `/api/v1`, but the app's origin does not
 */
export const runStreamUrl = (runId: string): string =>
  `/api/runs/${encodeURIComponent(runId)}/stream`;

/** Most live events kept for a run; older ones drop off the top */
export const MAX_RUN_EVENTS = 100;

/** Poll interval while a run is actively executing */
export const ACTIVE_POLL_INTERVAL_MS = 500;

/** Poll interval while a run is parked on a collect step */
export const WAITING_POLL_INTERVAL_MS = 15_000;

/** How often the stream route polls a run in the given status */
export const runPollIntervalMs = (status: string): number =>
  status === "waiting" ? WAITING_POLL_INTERVAL_MS : ACTIVE_POLL_INTERVAL_MS;

/** A stable key for a message, so a resend of the same state compares equal */
export const runEventKey = (message: unknown): string =>
  JSON.stringify(message) ?? "";

/**
 * Add a stream message to the event log. A stream time cap notice is
 * transport, not run state, and a message equal to the last one kept adds
 * nothing, so both return the log unchanged (same reference). The log keeps
 * at most `max` events, dropping the oldest
 */
export const appendRunEvent = <T extends RunStreamMessage>(
  events: T[],
  message: T,
  max: number = MAX_RUN_EVENTS,
): T[] => {
  if (message.timeout) return events;

  const last = events.at(-1);
  if (last !== undefined && runEventKey(last) === runEventKey(message))
    return events;

  const next = [...events, message];
  return next.length > max ? next.slice(next.length - max) : next;
};

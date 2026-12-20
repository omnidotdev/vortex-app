import { afterEach, describe, expect, it } from "bun:test";

import { cleanup, render, screen } from "@testing-library/react";

import { RunStatusBadge } from "./RunStatusBadge";

afterEach(cleanup);

describe("RunStatusBadge", () => {
  it("shows a waiting run as waiting, not by its raw status", () => {
    render(<RunStatusBadge status="waiting" />);

    const badge = screen.getByText("Waiting");

    // Its own color, apart from the fallback used for unknown statuses
    expect(badge.className).toContain("bg-purple-100");
  });

  it("falls back to the raw status for an unknown one", () => {
    render(<RunStatusBadge status="mystery" />);

    expect(screen.getByText("mystery").className).toContain("bg-gray-100");
  });
});

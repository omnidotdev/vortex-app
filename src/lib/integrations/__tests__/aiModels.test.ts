import { describe, expect, it } from "bun:test";

import { ANTHROPIC_MODELS, OPENAI_MODELS } from "../aiModels";

// Shut down upstream, so a pick would fail at run time
const RETIRED = [
  "gpt-4",
  "gpt-4-turbo",
  "gpt-3.5-turbo",
  "o3-mini",
  "o4-mini",
  "claude-sonnet-4-5",
  "claude-3-5-haiku-20241022",
];

describe("AI integration models", () => {
  it("offers no retired model ids", () => {
    const ids = [...OPENAI_MODELS, ...ANTHROPIC_MODELS].map((m) => m.value);
    for (const retired of RETIRED) {
      expect(ids).not.toContain(retired);
    }
  });

  it("offers the documented OpenAI replacements", () => {
    const ids = OPENAI_MODELS.map((m) => m.value);
    expect(ids).toContain("gpt-5.6-sol");
    expect(ids).toContain("gpt-5.6-terra");
  });
});

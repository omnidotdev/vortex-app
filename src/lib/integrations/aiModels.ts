/** A model offered in an AI integration's model picker */
interface AiModelOption {
  value: string;
  label: string;
}

/**
 * OpenAI models for the "Ask ChatGPT" action. Retired models are moved to
 * their documented replacements, see
 * https://developers.openai.com/api/docs/deprecations
 */
const OPENAI_MODELS: AiModelOption[] = [
  { value: "gpt-5.6-sol", label: "GPT-5.6 Sol (Most capable)" },
  { value: "gpt-5.6-terra", label: "GPT-5.6 Terra" },
  { value: "gpt-4o", label: "GPT-4o" },
  { value: "gpt-4o-mini", label: "GPT-4o Mini (Fast)" },
];

/** Anthropic models for the "Ask Claude" action */
const ANTHROPIC_MODELS: AiModelOption[] = [
  { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (Latest)" },
  { value: "claude-opus-5-5", label: "Claude Opus 5.5 (Most capable)" },
  { value: "claude-haiku-5-5", label: "Claude Haiku 5.5 (Fast)" },
];

export { ANTHROPIC_MODELS, OPENAI_MODELS };

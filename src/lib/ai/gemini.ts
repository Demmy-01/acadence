import "server-only";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

/**
 * The one place Acadence talks to an AI model.
 *
 * Provider: Google Gemini API, free tier (key from https://aistudio.google.com/apikey).
 * - Primary model: gemini-4-hydrogen (strongest model on the free tier).
 * - Fallback:      gemini-3.5-flash-lite (larger free daily quota), used
 *                  automatically when the primary is rate-limited or busy.
 * Both can be changed with GEMINI_MODEL / GEMINI_FALLBACK_MODEL without code changes.
 *
 * Note: on the free tier Google may use prompts and responses to improve its
 * products. Moving the Google Cloud project to a paid tier turns that off.
 */

const DEFAULT_MODEL = "gemini-4-hydrogen";
const DEFAULT_FALLBACK_MODEL = "gemini-3.5-flash-lite";

export class AiError extends Error {
  constructor(
    readonly code: "not_configured" | "busy" | "bad_output" | "blocked" | "failed",
    message: string,
  ) {
    super(message);
    this.name = "AiError";
  }
}

let client: GoogleGenAI | null = null;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AiError("not_configured", "GEMINI_API_KEY is not set.");
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export function isAiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function models() {
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const fallback = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL;
  return primary === fallback ? [primary] : [primary, fallback];
}

/**
 * Request options for every call. The SDK's own retries are off: retrying an
 * overloaded model wastes the student's wait, and the SDK's retry path can
 * hide the real status. We move straight to the next model instead.
 */
const REQUEST_OPTIONS = { retries: { strategy: "none" as const }, timeout_ms: 45_000 };

/** Errors worth trying the next model for: rate limits, overload, timeouts, network, unknown model. */
function shouldTryNextModel(error: unknown) {
  if (error instanceof AiError) return error.code === "bad_output";
  const status = (error as { status?: unknown })?.status;
  if (typeof status !== "number") return true; // timeout or connection error
  return status === 429 || status === 404 || status >= 500;
}

/** Zod → JSON Schema in the subset Gemini's structured output accepts. */
function toResponseSchema(schema: z.ZodType) {
  const json = z.toJSONSchema(schema, { target: "draft-2020-12" }) as Record<string, unknown>;
  delete json.$schema;
  return json;
}

export type AiResult<T> = {
  data: T;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
};

/**
 * Ask the model for JSON matching `schema`. The response is constrained to the
 * schema by the API and validated again here, so callers get typed data or an AiError.
 */
export async function generateJson<T>({
  system,
  input,
  schema,
}: {
  system: string;
  input: string;
  schema: z.ZodType<T>;
}): Promise<AiResult<T>> {
  const ai = getClient();
  const responseSchema = toResponseSchema(schema);
  let lastError: unknown;

  for (const model of models()) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input,
        system_instruction: system,
        response_format: { type: "text", mime_type: "application/json", schema: responseSchema },
        generation_config: { thinking_level: "medium" },
        store: false, // don't keep the student's work on Google's servers after the call
      }, REQUEST_OPTIONS);

      if (interaction.status !== "completed") {
        throw new AiError("blocked", `Interaction ended with status "${interaction.status}".`);
      }

      const text = interaction.output_text;
      if (!text) throw new AiError("bad_output", "The model returned no text.");

      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new AiError("bad_output", "The model returned invalid JSON.");
      }

      const result = schema.safeParse(parsed);
      if (!result.success) throw new AiError("bad_output", `Output didn't match the schema: ${result.error.message}`);

      return {
        data: result.data,
        model,
        inputTokens: interaction.usage?.total_input_tokens ?? null,
        outputTokens: interaction.usage?.total_output_tokens ?? null,
      };
    } catch (error) {
      lastError = error;
      console.warn(`[ai] ${model} failed:`, (error as Error)?.message ?? error);
      if (shouldTryNextModel(error)) continue;
      if (error instanceof AiError) throw error;
      throw new AiError("failed", "The AI request failed.");
    }
  }

  if (lastError instanceof AiError) throw lastError;
  throw new AiError("busy", "Every configured model is rate-limited or unavailable.");
}

import "server-only";
import type { FormState } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import type { AiFeature } from "@/lib/supabase/database.types";
import { AI_DAILY_LIMIT, aiRequestsToday } from "@/lib/projects";
import { AiError, isAiConfigured, type AiResult } from "./gemini";

export function aiErrorMessage(error: unknown): string {
  if (error instanceof AiError) {
    switch (error.code) {
      case "not_configured":
        return "AI isn't set up on this server yet. Add GEMINI_API_KEY to the environment.";
      case "busy":
        return "The AI service is at capacity right now. Please try again in a minute.";
      case "blocked":
        return "The AI couldn't answer that. Try rewording what you wrote.";
      default:
        return "The AI response didn't come through properly. Please try again.";
    }
  }
  return "Something went wrong. Please try again.";
}

/**
 * Every AI call a student makes goes through here: checks the server is set up,
 * enforces the fair-use daily limit, and logs the call.
 * `whileWaiting` tells the student what they can do if they've hit the limit.
 */
export async function runAi<T>(
  userId: string,
  feature: AiFeature,
  call: () => Promise<AiResult<T>>,
  whileWaiting?: { text: string; next?: FormState["next"] },
): Promise<{ error: FormState } | { result: AiResult<T> }> {
  if (!isAiConfigured()) return { error: { status: "error", message: aiErrorMessage(new AiError("not_configured", "")) } };

  const used = await aiRequestsToday(userId);
  if (used >= AI_DAILY_LIMIT) {
    return {
      error: {
        status: "error",
        message: `You've used today's ${AI_DAILY_LIMIT} AI requests. Your allowance resets at midnight (Lagos time).${
          whileWaiting ? ` ${whileWaiting.text}` : ""
        }`,
        next: whileWaiting?.next,
      },
    };
  }

  const supabase = await createClient();
  try {
    const result = await call();
    await supabase.from("ai_requests").insert({
      user_id: userId,
      feature,
      model: result.model,
      succeeded: true,
      input_tokens: result.inputTokens,
      output_tokens: result.outputTokens,
    });
    return { result };
  } catch (error) {
    await supabase.from("ai_requests").insert({ user_id: userId, feature, succeeded: false });
    return { error: { status: "error", message: aiErrorMessage(error) } };
  }
}

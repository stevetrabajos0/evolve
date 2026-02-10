import "server-only";

import { getAnthropicClient } from "./client";
import { assembleSelfContext } from "./assembly";
import { SELF_SYSTEM_PROMPT, buildSelfInsightPrompt } from "./prompts/self";

export async function generateSelfInsight(
  userId: string
): Promise<string | null> {
  const client = getAnthropicClient();
  if (!client) return null;

  try {
    const selfContext = await assembleSelfContext(userId);
    if (!selfContext) return null;

    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 300,
      system: SELF_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildSelfInsightPrompt(selfContext),
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    return textBlock?.text ?? null;
  } catch {
    console.error("Failed to generate self insight");
    return null;
  }
}

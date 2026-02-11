import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/ai/client";
import { assembleSelfContext } from "@/lib/ai/assembly";
import { SELF_SYSTEM_PROMPT } from "@/lib/ai/prompts/self";
import { MAESTRO_SYSTEM_PROMPT } from "@/lib/ai/prompts/learning";
import {
  TRACKER_SYSTEM_PROMPT,
  FACILITADOR_SYSTEM_PROMPT,
} from "@/lib/ai/prompts/goals";
import type { AiRole } from "@/lib/ai/prompts/types";

const ROLE_PROMPTS: Record<AiRole, string> = {
  espejo: SELF_SYSTEM_PROMPT,
  testigo: SELF_SYSTEM_PROMPT,
  maestro: MAESTRO_SYSTEM_PROMPT,
  tracker: TRACKER_SYSTEM_PROMPT,
  facilitador: FACILITADOR_SYSTEM_PROMPT,
};

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = getAnthropicClient();
  if (!client) {
    return NextResponse.json(
      { error: "AI not configured" },
      { status: 503 }
    );
  }

  const body = await req.json();
  const { messages, role = "espejo", ritualContext } = body as {
    messages: { role: "user" | "assistant"; content: string }[];
    role?: AiRole;
    ritualContext?: string;
  };

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "Messages required" },
      { status: 400 }
    );
  }

  const selfContext = await assembleSelfContext(user.id);
  const ritualSection = ritualContext ? `\n\n---\n\n${ritualContext}` : "";
  const systemPrompt = `${ROLE_PROMPTS[role]}\n\n---\n\n${selfContext}${ritualSection}`;

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  const readable = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(event.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}

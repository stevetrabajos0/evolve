import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/ai/client";
import { assembleSelfContext } from "@/lib/ai/assembly";
import {
  WRITING_SYSTEM_PROMPT,
  buildPostEntryPrompt,
} from "@/lib/ai/prompts/writing";
import type { JournalAiInsights } from "@/types";

export async function POST(request: Request) {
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

  const { entryContent } = await request.json();
  if (!entryContent?.trim()) {
    return NextResponse.json(
      { error: "Entry content is required" },
      { status: 400 }
    );
  }

  try {
    const selfContext = await assembleSelfContext(user.id);
    if (!selfContext) {
      return NextResponse.json(
        { error: "Could not load user context" },
        { status: 500 }
      );
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 500,
      system: WRITING_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildPostEntryPrompt(selfContext, entryContent),
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const rawText = textBlock?.text ?? "";

    let parsed: JournalAiInsights;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        insights: [],
        suggestedType: null,
        suggestedTypeReason: null,
      };
    }

    return NextResponse.json(parsed);
  } catch {
    console.error("Failed to generate post-entry insights");
    return NextResponse.json(
      { error: "Failed to generate insights" },
      { status: 500 }
    );
  }
}

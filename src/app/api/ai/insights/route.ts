import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/ai/client";
import { assembleSelfContext } from "@/lib/ai/assembly";
import {
  INSIGHTS_SYSTEM_PROMPT,
  buildInsightsPrompt,
} from "@/lib/ai/prompts/insights";
import { db } from "@/db";
import { journalEntries } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { stripHtml } from "@/lib/utils";
import type { ProactiveInsight } from "@/types";

export async function POST() {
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

  try {
    const [selfContext, entries] = await Promise.all([
      assembleSelfContext(user.id),
      db
        .select({
          content: journalEntries.content,
          type: journalEntries.type,
          createdAt: journalEntries.createdAt,
        })
        .from(journalEntries)
        .where(eq(journalEntries.userId, user.id))
        .orderBy(desc(journalEntries.createdAt))
        .limit(10),
    ]);

    if (!selfContext) {
      return NextResponse.json(
        { error: "Could not load user context" },
        { status: 500 }
      );
    }

    // Strip HTML from entry content for cleaner AI input
    const cleanEntries = entries.map((e) => ({
      ...e,
      content: stripHtml(e.content),
    }));

    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 500,
      system: INSIGHTS_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildInsightsPrompt(selfContext, cleanEntries),
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const rawText = textBlock?.text ?? "";

    let parsed: { insights: ProactiveInsight[] };
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { insights: [] };
    }

    return NextResponse.json(parsed);
  } catch {
    console.error("Failed to generate proactive insights");
    return NextResponse.json(
      { error: "Failed to generate insights" },
      { status: 500 }
    );
  }
}

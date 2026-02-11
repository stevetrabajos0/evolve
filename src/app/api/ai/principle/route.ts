import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/ai/client";
import { assembleSelfContext } from "@/lib/ai/assembly";
import { buildGeneratePrinciplePrompt } from "@/lib/ai/prompts/learning";
import type { GeneratedPrinciple } from "@/types";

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

  const { mode, directedEntityType, directedEntityText, excludeDisciplines } =
    await request.json();

  if (!mode || (mode !== "free" && mode !== "directed")) {
    return NextResponse.json(
      { error: "Valid mode required (free or directed)" },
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

    const prompt = buildGeneratePrinciplePrompt(selfContext, mode, {
      directedEntityType,
      directedEntityText,
      excludeDisciplines,
    });

    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 500,
      system:
        "Eres un generador de principios multidisciplinarios. Responde ÚNICAMENTE con JSON válido, sin markdown ni texto adicional.",
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const rawText = textBlock?.text ?? "";

    let parsed: GeneratedPrinciple;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch {
    console.error("Failed to generate principle");
    return NextResponse.json(
      { error: "Failed to generate principle" },
      { status: 500 }
    );
  }
}

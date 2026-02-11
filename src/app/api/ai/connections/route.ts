import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAnthropicClient } from "@/lib/ai/client";
import { assembleSelfContext } from "@/lib/ai/assembly";
import { buildSuggestConnectionsPrompt } from "@/lib/ai/prompts/learning";
import { getPrinciple, getConnectableEntities } from "@/lib/data/principles";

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

  const { principleId } = await request.json();
  if (!principleId) {
    return NextResponse.json(
      { error: "principleId is required" },
      { status: 400 }
    );
  }

  try {
    const [principle, entities, selfContext] = await Promise.all([
      getPrinciple(user.id, principleId),
      getConnectableEntities(user.id),
      assembleSelfContext(user.id),
    ]);

    if (!principle) {
      return NextResponse.json(
        { error: "Principle not found" },
        { status: 404 }
      );
    }

    if (!selfContext) {
      return NextResponse.json(
        { error: "Could not load user context" },
        { status: 500 }
      );
    }

    const prompt = buildSuggestConnectionsPrompt(
      selfContext,
      {
        id: principle.id,
        title: principle.title,
        discipline: principle.discipline,
        content: principle.content,
      },
      entities.principles.map((p) => ({
        id: p.id,
        title: p.name,
        discipline: "",
      })),
      entities.goals.map((g) => ({ id: g.id, name: g.name })),
      entities.declarations.map((d) => ({ id: d.id, text: d.name }))
    );

    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 500,
      system:
        "Eres un motor de conexiones interdisciplinarias. Responde ÚNICAMENTE con JSON válido, sin markdown ni texto adicional.",
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    const rawText = textBlock?.text ?? "";

    let parsed: {
      suggestions: {
        targetType: string;
        targetId: string;
        targetName: string;
        reason: string;
      }[];
    };
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { suggestions: [] };
    }

    return NextResponse.json(parsed);
  } catch {
    console.error("Failed to suggest connections");
    return NextResponse.json(
      { error: "Failed to suggest connections" },
      { status: 500 }
    );
  }
}

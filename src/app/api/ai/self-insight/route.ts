import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateSelfInsight } from "@/lib/ai/generate";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const insight = await generateSelfInsight(user.id);

  return NextResponse.json({ insight });
}

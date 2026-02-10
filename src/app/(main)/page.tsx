import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSelfPortraitData } from "@/lib/data/self";
import { SelfSkeleton } from "@/components/self/self-skeleton";
import { SelfPortrait } from "@/components/self/self-portrait";
import { Separator } from "@/components/ui/separator";

export default function SelfPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">Self</h2>
      <p className="mt-2 text-muted-foreground">
        Tu retrato vivo — quién eres, en qué crees, hacia dónde vas.
      </p>
      <Separator className="my-6" />
      <Suspense fallback={<SelfSkeleton />}>
        <SelfPortraitContent />
      </Suspense>
    </div>
  );
}

async function SelfPortraitContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const todayDate = new Date().toLocaleDateString("en-CA");
  const data = await getSelfPortraitData(user.id, todayDate);

  if (!data) return null;

  return <SelfPortrait data={data} />;
}

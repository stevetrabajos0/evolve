import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const userName = user.user_metadata?.name ?? "";
  const userEmail = user.email ?? "";

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-48 md:shrink-0 md:flex-col md:border-r">
        <div className="flex h-14 items-center px-4">
          <span className="text-lg font-bold tracking-tight">Evolve</span>
        </div>
        <BottomNav />
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col">
        <Header userName={userName} userEmail={userEmail} />
        <main className="flex-1 px-4 py-6 pb-20 md:px-6 md:pb-6">
          {children}
        </main>
        {/* Mobile bottom nav */}
        <div className="md:hidden">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}

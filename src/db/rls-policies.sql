-- ============================================
-- RLS Policies + User Sync Trigger
-- ============================================
-- Ejecutar manualmente en Supabase SQL Editor
-- después de hacer drizzle-kit push
-- ============================================

-- ── Enable RLS on all tables ──

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_declarations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.principles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rituals ENABLE ROW LEVEL SECURITY;

-- ── Users table (uses id = auth.uid()) ──

CREATE POLICY "users_select_own" ON public.users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- ── Standard policy for tables with user_id column ──

-- identity_declarations
CREATE POLICY "identity_declarations_select" ON public.identity_declarations
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "identity_declarations_insert" ON public.identity_declarations
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "identity_declarations_update" ON public.identity_declarations
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "identity_declarations_delete" ON public.identity_declarations
  FOR DELETE USING (user_id = auth.uid());

-- votes
CREATE POLICY "votes_select" ON public.votes
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "votes_insert" ON public.votes
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "votes_update" ON public.votes
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "votes_delete" ON public.votes
  FOR DELETE USING (user_id = auth.uid());

-- goals
CREATE POLICY "goals_select" ON public.goals
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "goals_insert" ON public.goals
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "goals_update" ON public.goals
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "goals_delete" ON public.goals
  FOR DELETE USING (user_id = auth.uid());

-- principles
CREATE POLICY "principles_select" ON public.principles
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "principles_insert" ON public.principles
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "principles_update" ON public.principles
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "principles_delete" ON public.principles
  FOR DELETE USING (user_id = auth.uid());

-- journal_entries
CREATE POLICY "journal_entries_select" ON public.journal_entries
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "journal_entries_insert" ON public.journal_entries
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "journal_entries_update" ON public.journal_entries
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "journal_entries_delete" ON public.journal_entries
  FOR DELETE USING (user_id = auth.uid());

-- connections
CREATE POLICY "connections_select" ON public.connections
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "connections_insert" ON public.connections
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "connections_update" ON public.connections
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "connections_delete" ON public.connections
  FOR DELETE USING (user_id = auth.uid());

-- leaks
CREATE POLICY "leaks_select" ON public.leaks
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "leaks_insert" ON public.leaks
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "leaks_update" ON public.leaks
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "leaks_delete" ON public.leaks
  FOR DELETE USING (user_id = auth.uid());

-- rituals
CREATE POLICY "rituals_select" ON public.rituals
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "rituals_insert" ON public.rituals
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "rituals_update" ON public.rituals
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "rituals_delete" ON public.rituals
  FOR DELETE USING (user_id = auth.uid());

-- ── Trigger: sync auth.users → public.users ──

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'name', ''));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

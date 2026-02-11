# Plan: Objetivos + Rituales + Insights

> Generado: 2026-02-10
> PRD Feature: "Objetivos + Rituales + Insights (P1)"
> INITIAL: `.agents/initial/evolve-app.md` #5

## Context

This is the last feature to complete Evolve v1.0. The app has 4 spaces — Self, Escribir, Aprender, **Objetivos** — and the Objetivos page is currently a stub ("En desarrollo"). All DB tables (goals, rituals, leaks) and enums already exist. The AI chat route supports streaming with role-based prompts, but the `tracker` role is a placeholder. Morning/night routines already work in Self (vote-focused). This feature builds: goals CRUD with waitlist, weekly/monthly conversational rituals with AI, and proactive pattern detection insights.

## Progress Tracking

**Status:** 🔄 IN PROGRESS
**Current Phase:** Phase 2
**Total Phases:** 6

---

## Phase 1: Goals Data Layer + Server Actions ✅ DONE

**Goal:** All goals CRUD operations working. Testable via Drizzle studio.

- [x] Task 1.1: Add derived types to `src/types/index.ts`
  - `GoalWithDeclaration = Goal & { declarationText: string | null }`
  - `GoalFormData` (type, declarationId, all linear+exponential fields)
- [x] Task 1.2: Create `src/lib/data/goals.ts`
  - `getGoalById(userId, goalId)` — single goal with ownership check
  - `getAllGoalsForPage(userId)` — returns `{ active: Goal[], waitlist: Goal[] }` (active=isActive+position=0, waitlist=isActive+position>0 ordered by position)
  - `getGoalWithDeclaration(userId, goalId)` — goal joined with declaration text
  - Reuse existing `getActiveGoals()` in `self.ts` for Self portrait (no changes there)
- [x] Task 1.3: Create `src/lib/actions/goals.ts`
  - Follow pattern from `src/lib/actions/entries.ts` (getAuthUserId, revalidatePath)
  - `createGoal(data: GoalFormData)` — enforce max 1 linear + 1 exponential active (position=0). If slot taken, auto-assign to waitlist (position = max+1)
  - `updateGoal(id, data: Partial<GoalFormData>)` — ownership check
  - `updateGoalMetric(id, currentMetric)` — quick metric update for linear
  - `incrementSeedsLaunched(id)` — seeds_launched + 1 for exponential
  - `completeGoal(id, learning)` — set completedAt + completionLearning + isActive=false. Promote next in waitlist (same type, lowest position → position=0)
  - `abandonGoal(id, reason)` — set abandonedAt + abandonmentReason + isActive=false. Promote next in waitlist
  - `reorderWaitlist(goalIds: string[])` — update positions (1, 2, 3...)

**Validation:** Verify CRUD via `npx drizzle-kit studio` — create goals, check waitlist promotion on complete/abandon, verify max-1-per-type constraint.

---

## Phase 2: Objetivos Page + Goal Components 📋 PENDING

**Goal:** Full Objetivos page with active goals, waitlist, create/complete/abandon flows.

- [ ] Task 2.1: Replace stub `src/app/(main)/objetivos/page.tsx`
  - Async server component pattern (Suspense + Skeleton)
  - Fetch: `getAllGoalsForPage(userId)` + active declarations (for create form anchor)
  - Pass to `ObjetivosView` client component
- [ ] Task 2.2: Create `src/components/goals/objetivos-view.tsx` (client)
  - Sections: Active goals (max 2 cards), "Crear objetivo" button, Waitlist
  - Empty state with CTA if no goals
- [ ] Task 2.3: Create `src/components/goals/goal-card-detail.tsx` (client)
  - Linear: destination, target date, lever, progress bar, "Actualizar metrica" inline
  - Exponential: field, seed description, seeds counter with "+" button, commitment, signal
  - Both: declaration anchor badge, Edit/Complete/Abandon actions
- [ ] Task 2.4: Create `src/components/goals/create-goal-form.tsx` (client)
  - Step 1: select type (linear/exponential) with icons
  - Step 2: type-specific fields + declaration selector dropdown
  - Submit calls `createGoal` server action
- [ ] Task 2.5: Create `src/components/goals/waitlist-section.tsx` (client)
  - List of waitlisted goals ordered by position
  - Up/down arrow buttons to reorder (no drag-and-drop for MVP)
  - Type icon + name + position
- [ ] Task 2.6: Create `src/components/goals/complete-goal-dialog.tsx` + `abandon-goal-dialog.tsx`
  - Complete: textarea "Que aprendiste?" → calls `completeGoal`
  - Abandon: textarea "Por que abandonas?" → calls `abandonGoal`
  - Both show waitlist promotion message if applicable

**Validation:** Create linear + exponential goals, verify max-1-per-type (overflow to waitlist). Complete a goal — verify waitlist promotion. Update metrics. Increment seeds. Reorder waitlist. `npm run build` passes.

---

## Phase 3: Ritual AI Prompts + Data Layer 📋 PENDING

**Goal:** AI prompts for tracker/facilitador roles, period data queries, ritual actions.

- [ ] Task 3.1: Create `src/lib/ai/prompts/goals.ts`
  - `TRACKER_SYSTEM_PROMPT` — "Eres el Tracker en Evolve. Muestra progreso con datos, detecta patrones, celebra avances. Para lineales: metricas y palancas. Para exponenciales: traccion de semillas. NUNCA juzgues. Maximo 2-3 oraciones."
  - `FACILITADOR_SYSTEM_PROMPT` — "Eres el Facilitador en Evolve. Guia revision [tipo] con datos reales. Preguntas especificas basadas en evidencia. Confronta divergencia. Celebra progreso genuino. NUNCA sermonees."
  - `buildRitualContextPrompt(ritualType, periodData)` — formats period data as structured context
- [ ] Task 3.2: Update `src/lib/ai/prompts/types.ts` — add `"facilitador"` to AiRole
- [ ] Task 3.3: Update `src/app/api/ai/chat/route.ts`
  - Import tracker + facilitador prompts
  - Update `ROLE_PROMPTS` map (tracker → TRACKER_SYSTEM_PROMPT, facilitador → FACILITADOR_SYSTEM_PROMPT)
  - Accept optional `ritualContext` string in request body. If provided, append after selfContext in system prompt
- [ ] Task 3.4: Create `src/lib/data/rituals.ts`
  - `getWeeklyPeriodData(userId)` — last 7 days: votes per declaration (voted/total), goal metric deltas, seeds launched, active leaks
  - `getMonthlyPeriodData(userId)` — last 30 days: vote consistency %, goal milestones, principles count, entries count, leaks overview
  - `getLastRitualByType(userId, type)` — for timing triggers
- [ ] Task 3.5: Create `src/lib/actions/rituals.ts`
  - `startRitual(type: "weekly" | "monthly")` — creates ritual record, returns id
  - `saveRitualConversation(id, conversation, insights?)` — saves transcript + insights
  - `markRitualComplete(id)` — sets completed=true
- [ ] Task 3.6: Add types to `src/types/index.ts`
  - `WeeklyPeriodData`, `MonthlyPeriodData`
  - `RitualConversation = { role: "user" | "assistant"; content: string }[]`

**Validation:** Call `/api/ai/chat` with `role: "tracker"` — verify correct prompt used. Call with `role: "facilitador"` + `ritualContext` — verify context injected. Check period data queries return correct data.

---

## Phase 4: Ritual Chat UI 📋 PENDING

**Goal:** Conversational ritual interface in Objetivos page.

- [ ] Task 4.1: Create `src/components/rituals/period-summary.tsx`
  - Collapsible card showing period data
  - Weekly: vote heatmap (7 days), goal progress, seeds count
  - Monthly: vote consistency %, milestones, principles/entries count
- [ ] Task 4.2: Create `src/components/rituals/ritual-chat.tsx` (client)
  - Based on `src/components/learn/reflection-chat.tsx` streaming pattern
  - Props: ritualType, periodData, ritualId, onComplete, onClose
  - Auto-starts with period data summary as initial user message
  - Uses `role: "facilitador"`, passes period data as `ritualContext`
  - Period summary card at top (collapsible)
  - On complete: saves conversation via `saveRitualConversation` + `markRitualComplete`
  - Taller chat area than reflection chat (longer conversations)
- [ ] Task 4.3: Create `src/components/rituals/ritual-trigger.tsx` (client)
  - Card/button in Objetivos page
  - Shows "Revision semanal" if last weekly > 5 days ago (or never)
  - Shows "Revision mensual" if last monthly > 25 days ago (or never)
  - On click: opens ritual chat inline
- [ ] Task 4.4: Integrate rituals in Objetivos page
  - Modify `src/app/(main)/objetivos/page.tsx` — fetch last ritual dates + period data
  - Modify `src/components/goals/objetivos-view.tsx` — render ritual trigger section at top

**Validation:** Start weekly ritual — verify period data appears, conversation streams, saves on complete. Check monthly trigger only shows near end of month. Verify `lastRitualDate` updates in Self context after completing.

---

## Phase 5: Proactive Insights 📋 PENDING

**Goal:** AI detects patterns in journal entries, surfaces in Self.

- [ ] Task 5.1: Create `src/lib/ai/prompts/insights.ts`
  - `INSIGHTS_SYSTEM_PROMPT` — "Eres el Detector de Patrones. Analiza journal entries y detecta: temas recurrentes, emociones repetidas, ideas sin desarrollar, divergencia identidad/votos. Solo lo significativo. Maximo 1-2 insights de 1-2 oraciones. Si no hay nada, array vacio."
  - `buildInsightsPrompt(selfContext, recentEntries)` — feeds last 10 entries + self context
- [ ] Task 5.2: Create `src/app/api/ai/insights/route.ts`
  - POST, auth check, client check
  - Fetch last 10 journal entries
  - Call Claude (non-streaming, JSON response)
  - Return `ProactiveInsight[]`
- [ ] Task 5.3: Add `ProactiveInsight` type to `src/types/index.ts`
  - `{ type: "pattern" | "divergence" | "undeveloped" | "emotion"; content: string }`
- [ ] Task 5.4: Create `src/components/self/proactive-insights.tsx` (client)
  - Fetches `/api/ai/insights` on mount (only if totalEntries > 5)
  - Subtle card with Sparkles icon: "He notado algo..."
  - Expandable to show 1-2 insights
  - "Ignorar" button to dismiss
  - Graceful handling of empty response (don't render)
- [ ] Task 5.5: Modify `src/components/self/self-portrait.tsx` — add ProactiveInsights below AiInsight section, pass `context.totalEntries`

**Validation:** With 5+ entries, verify insights appear in Self. With <5, verify nothing renders. Test empty AI response. Test "Ignorar" dismissal. `npm run build` passes.

---

## Phase 6: Integration + Polish 📋 PENDING

**Goal:** Wire everything together, enhance self.md context, verify end-to-end.

- [ ] Task 6.1: Modify `src/components/self/goals-preview.tsx` — make cards link to `/objetivos`, add "Ver todo" if waitlist exists
- [ ] Task 6.2: Modify `src/lib/ai/assembly.ts` — enrich goals section (add lever, progress %, commitment period, signal to observe). Add last ritual summary line
- [ ] Task 6.3: Extend `UserContext` in `src/types/index.ts` with `lastWeeklyRitualDate` and `lastMonthlyRitualDate`. Update `getUserContext` in `src/lib/data/self.ts` to fetch both
- [ ] Task 6.4: Modify `src/components/self/context-summary.tsx` — show last weekly/monthly ritual dates

**Validation (end-to-end):**
```bash
npm run lint
npm run build
```
- Full flow: Create goal → Update metrics → Start weekly ritual → Complete ritual → Verify Self updates
- All states: empty, 1 goal, 2 active, goals + waitlist
- Proactive insights with 5+ journal entries
- All AI roles respond correctly (tracker, facilitador, insights)

---

## Files Summary

### New files (17)
| File | Phase |
|------|-------|
| `src/lib/data/goals.ts` | 1 |
| `src/lib/actions/goals.ts` | 1 |
| `src/lib/data/rituals.ts` | 3 |
| `src/lib/actions/rituals.ts` | 3 |
| `src/lib/ai/prompts/goals.ts` | 3 |
| `src/lib/ai/prompts/insights.ts` | 5 |
| `src/app/api/ai/insights/route.ts` | 5 |
| `src/components/goals/objetivos-view.tsx` | 2 |
| `src/components/goals/goal-card-detail.tsx` | 2 |
| `src/components/goals/create-goal-form.tsx` | 2 |
| `src/components/goals/waitlist-section.tsx` | 2 |
| `src/components/goals/complete-goal-dialog.tsx` | 2 |
| `src/components/goals/abandon-goal-dialog.tsx` | 2 |
| `src/components/rituals/ritual-chat.tsx` | 4 |
| `src/components/rituals/period-summary.tsx` | 4 |
| `src/components/rituals/ritual-trigger.tsx` | 4 |
| `src/components/self/proactive-insights.tsx` | 5 |

### Modified files (9)
| File | Phase | Change |
|------|-------|--------|
| `src/types/index.ts` | 1,3,5 | Add GoalWithDeclaration, GoalFormData, period types, ProactiveInsight |
| `src/app/(main)/objetivos/page.tsx` | 2,4 | Replace stub → full async server component |
| `src/lib/ai/prompts/types.ts` | 3 | Add "facilitador" to AiRole |
| `src/app/api/ai/chat/route.ts` | 3 | Wire tracker + facilitador prompts, accept ritualContext |
| `src/components/self/self-portrait.tsx` | 5 | Add ProactiveInsights component |
| `src/components/self/goals-preview.tsx` | 6 | Add links to /objetivos |
| `src/lib/ai/assembly.ts` | 6 | Enrich goals + ritual context in self.md |
| `src/lib/data/self.ts` | 6 | Extend getUserContext with ritual dates |
| `src/components/self/context-summary.tsx` | 6 | Show ritual dates |

## Key Patterns to Reuse

| Pattern | Source File |
|---------|-------------|
| Server actions (auth + CRUD + revalidate) | `src/lib/actions/entries.ts` |
| Data queries ("server-only" + Drizzle) | `src/lib/data/self.ts` |
| Async page (Suspense + Skeleton) | `src/app/(main)/aprender/page.tsx` |
| Streaming chat UI | `src/components/learn/reflection-chat.tsx` |
| AI prompt structure | `src/lib/ai/prompts/learning.ts` |
| Goal card design | `src/components/self/goals-preview.tsx` |

## Design Decisions

- **Leaks stay user-level**: Schema has no `goalId` on leaks. Shown alongside goals but not formally linked
- **Reuse `/api/ai/chat` for rituals**: Add `facilitador` role + `ritualContext` param instead of separate route
- **Insights are non-streaming**: One-shot JSON response like post-entry, not a chat
- **Waitlist reorder with buttons**: Up/down arrows, no drag-and-drop library for MVP
- **Ritual timing is advisory**: Shows trigger when ~7/25 days have passed, but user controls when

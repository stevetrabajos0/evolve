# Plan: Aprendizaje + Principios + Conexiones

> Generado: 2026-02-10
> PRD Feature: "Aprendizaje + Principios + Conexiones (P1)"
> INITIAL: `.agents/initial/evolve-app.md` #4

## Contexto

El espacio "Aprender" permite descubrir principios de múltiples disciplinas e integrarlos a la vida del usuario. Tiene dos modos (libre con aleatoriedad real, dirigido por objetivo/declaración), reflexión guiada con IA (rol Maestro Socrático), banco personal de principios, y un sistema de conexiones polimórficas entre entidades.

**DB ya existe:** Las tablas `principles` y `connections` están definidas en el schema. Solo falta el código de aplicación.

## Progress Tracking

**Status:** 🔄 IN PROGRESS
**Current Phase:** Phase 2
**Total Phases:** 4

---

## Phase 1: Data Layer + AI Engine ✅ DONE

Backend foundation: queries, server actions, prompts, y API routes.

- [x] **Task 1.1:** Create `src/lib/data/principles.ts` — Data queries
- [x] **Task 1.2:** Add types to `src/types/index.ts`
- [x] **Task 1.3:** Create `src/lib/actions/principles.ts` — Server actions
- [x] **Task 1.4:** Create `src/lib/ai/prompts/learning.ts` — Maestro prompts
- [x] **Task 1.5:** Update `src/app/api/ai/chat/route.ts` — Wire maestro prompt
- [x] **Task 1.6:** Create `src/app/api/ai/principle/route.ts` — Generate principle (JSON)
- [x] **Task 1.7:** Create `src/app/api/ai/connections/route.ts` — Suggest connections (JSON)

**Validación:** ✅ `npm run build` pasa.

---

## Phase 2: Learning Flow (Core /aprender) 📋 PENDING

Core experience: mode toggle → AI generates principle → save/reflect/skip → next.

- [ ] **Task 2.1:** Replace `src/app/(main)/aprender/page.tsx` — Server component
  - Title + subtitle + "Mi banco" button (links to /aprender/banco)
  - Separator + Suspense wrapper
  - `LearningFlowContent` async: fetch active goals + declarations → pass to client

- [ ] **Task 2.2:** Create `src/components/learn/mode-selector.tsx`
  - Two side-by-side cards: "Explorar algo nuevo" (Compass) / "Pensar sobre algo que construyo" (Target)
  - `onSelectFree()` / `onSelectDirected()` callbacks
  - Styling: `rounded-lg border p-6 cursor-pointer hover:bg-muted/30 transition-colors`

- [ ] **Task 2.3:** Create `src/components/learn/directed-selector.tsx`
  - Lists active goals and declarations as selectable cards
  - `onSelect(entityType, entityId)` + `onBack()` callbacks
  - Section headers: "Objetivos activos", "Declaraciones"

- [ ] **Task 2.4:** Create `src/components/learn/principle-card.tsx`
  - Displays generated principle: DisciplineBadge, title, content, reflectionQuestions
  - `compact` prop for collapsed view during reflection
  - Card: `rounded-lg border p-4`

- [ ] **Task 2.5:** Create `src/components/learn/discipline-badge.tsx`
  - Color-coded Badge by discipline keyword matching
  - Categories: ciencias=blue, filosofia=violet, artes=amber, psicologia=green, etc.
  - Follow `EntryTypeBadge` pattern from journal

- [ ] **Task 2.6:** Create `src/components/learn/reflection-chat.tsx`
  - Streaming chat with `/api/ai/chat` role="maestro"
  - Props: principle, onSaveReflection, onClose
  - Multi-turn conversation, stream consumption with ReadableStream reader
  - "Guardar reflexión" saves consolidated text, "Cerrar" discards

- [ ] **Task 2.7:** Create `src/components/learn/learning-flow.tsx` — Main orchestrator
  - State machine: idle → mode_select → (directed_select) → loading → viewing → reflecting → saving
  - Integrates ModeSelector, DirectedSelector, PrincipleCard, ReflectionChat
  - Actions: Guardar (savePrinciple), Reflexionar (open chat), Siguiente (fetch next), Cambiar modo
  - `excludeDisciplines` state to avoid repeats in session
  - After save: show success, offer "Crear conexión" or "Siguiente"

- [ ] **Task 2.8:** Create `src/components/learn/learning-skeleton.tsx`
  - Two skeleton cards side by side (mode selector placeholder)

**Validación:** Flujo completo funciona: seleccionar modo → ver principio → guardar/reflexionar/skip → siguiente. Modo dirigido filtra por contexto. Modo libre muestra disciplinas diversas.

---

## Phase 3: Banco de Principios 📋 PENDING

Collection view with filters, detail page with reflection editing.

- [ ] **Task 3.1:** Create `src/app/(main)/aprender/banco/page.tsx` — Feed page
  - Same structure as `src/app/(main)/escribir/page.tsx`
  - Title "Banco de Principios" + "Aprender nuevo" button
  - PrincipleFilters + Suspense(BancoContent)
  - BancoContent: auth → build filters → getPrinciples + getPrincipleCount
  - URL params: `?search=&discipline=&mode=&connections=&offset=`

- [ ] **Task 3.2:** Create `src/components/principles/principle-filters.tsx`
  - Follow exact pattern from `src/components/journal/entry-filters.tsx`
  - Search (debounced 300ms), discipline dropdown, mode filter, "Con conexiones" toggle
  - URL-based state with useSearchParams + useRouter

- [ ] **Task 3.3:** Create `src/components/principles/principles-feed.tsx`
  - List of PrincipleFeedCard + count text + "Cargar más" pagination
  - Follow `entries-feed.tsx` pattern

- [ ] **Task 3.4:** Create `src/components/principles/principle-feed-card.tsx`
  - Link to `/aprender/banco/[id]`
  - Title, DisciplineBadge, mode badge, content preview (150 chars), connectionCount badge, relative date
  - Styling: `rounded-lg border p-4 hover:bg-muted/30`

- [ ] **Task 3.5:** Create `src/app/(main)/aprender/banco/[id]/page.tsx` — Detail page
  - Server component: auth → getPrinciple + getConnectableEntities → PrincipleDetail
  - NotFound if principle doesn't exist or wrong user

- [ ] **Task 3.6:** Create `src/components/principles/principle-detail.tsx`
  - Header: back button + delete (with confirm dialog)
  - Metadata: discipline + mode + learned date
  - Content: full text in bordered card
  - Reflection: display or inline edit with Textarea
  - Connections: ConnectionsList component
  - Actions: "Agregar conexión" + "Reflexionar más" (opens streaming chat)

- [ ] **Task 3.7:** Create `src/components/principles/banco-skeleton.tsx`
  - 5 card-shaped loading placeholders

**Validación:** Navegar a `/aprender/banco`. Filtrar por disciplina, modo, búsqueda. Click en detalle. Editar reflexión. Eliminar principio. Ver conexiones.

---

## Phase 4: Connections System 📋 PENDING

Connection creation, AI suggestions, viewing connections from any entity.

- [ ] **Task 4.1:** Create `src/components/connections/entity-type-badge.tsx`
  - Color-coded badge per entity type: principle=violet, goal=blue, declaration=emerald, entry=amber
  - Spanish labels: Principio, Objetivo, Declaración, Entrada

- [ ] **Task 4.2:** Create `src/components/connections/connections-list.tsx`
  - Reusable list of connections for any entity
  - Each: EntityTypeBadge + target name + synthesis + delete button
  - Cards: `rounded-lg border p-3`

- [ ] **Task 4.3:** Create `src/components/connections/connection-creator.tsx`
  - Dialog/modal for creating connections
  - Shows AI suggestions first (if provided) as clickable cards with reason
  - Manual selection: Tabs (Principios / Objetivos / Declaraciones / Entradas) with searchable lists
  - Textarea for optional synthesis
  - Calls createConnection server action

- [ ] **Task 4.4:** Integrate connections in learning flow
  - Modify `src/components/learn/learning-flow.tsx`
  - After saving principle: fetch AI suggestions from `/api/ai/connections`
  - Show ConnectionCreator with suggestions
  - User can accept suggestion, create manual connection, or skip

- [ ] **Task 4.5:** Wire connections in principle detail
  - Modify `src/app/(main)/aprender/banco/[id]/page.tsx` — also fetch connectableEntities
  - Modify `src/components/principles/principle-detail.tsx` — use ConnectionsList + ConnectionCreator

- [ ] **Task 4.6:** Update PrinciplesPreview link
  - Modify `src/components/self/principles-preview.tsx`
  - "Ver todos" → `/aprender/banco` (line 43)
  - Keep "Ir a Aprender" → `/aprender` in empty state

**Validación:** Desde learning flow: guardar principio → ver sugerencias IA → crear conexión. Desde banco detail: ver conexiones, agregar nueva, editar síntesis, eliminar. Desde Self: "Ver todos" lleva a banco.

---

## Archivos

### Nuevos (19)

| Archivo | Fase |
|---------|------|
| `src/lib/data/principles.ts` | 1 |
| `src/lib/actions/principles.ts` | 1 |
| `src/lib/ai/prompts/learning.ts` | 1 |
| `src/app/api/ai/principle/route.ts` | 1 |
| `src/app/api/ai/connections/route.ts` | 1 |
| `src/components/learn/mode-selector.tsx` | 2 |
| `src/components/learn/directed-selector.tsx` | 2 |
| `src/components/learn/principle-card.tsx` | 2 |
| `src/components/learn/discipline-badge.tsx` | 2 |
| `src/components/learn/reflection-chat.tsx` | 2 |
| `src/components/learn/learning-flow.tsx` | 2 |
| `src/components/learn/learning-skeleton.tsx` | 2 |
| `src/app/(main)/aprender/banco/page.tsx` | 3 |
| `src/app/(main)/aprender/banco/[id]/page.tsx` | 3 |
| `src/components/principles/principle-filters.tsx` | 3 |
| `src/components/principles/principles-feed.tsx` | 3 |
| `src/components/principles/principle-feed-card.tsx` | 3 |
| `src/components/principles/principle-detail.tsx` | 3 |
| `src/components/principles/banco-skeleton.tsx` | 3 |
| `src/components/connections/entity-type-badge.tsx` | 4 |
| `src/components/connections/connections-list.tsx` | 4 |
| `src/components/connections/connection-creator.tsx` | 4 |

### Modificados (5)

| Archivo | Fase | Cambio |
|---------|------|--------|
| `src/types/index.ts` | 1 | Add PrincipleFilters, ConnectionWithDetails, GeneratedPrinciple, etc. |
| `src/app/api/ai/chat/route.ts` | 1 | Wire MAESTRO_SYSTEM_PROMPT |
| `src/app/(main)/aprender/page.tsx` | 2 | Replace placeholder with learning flow |
| `src/components/learn/learning-flow.tsx` | 4 | Add post-save connection suggestions |
| `src/components/self/principles-preview.tsx` | 4 | "Ver todos" → /aprender/banco |

## Patterns a Seguir

| Pattern | Referencia |
|---------|-----------|
| Data queries | `src/lib/data/self.ts` (getRecentPrinciples, connectionCount join) |
| Server actions | `src/lib/actions/entries.ts` (getAuthUserId, ownership, revalidate) |
| AI JSON route | `src/app/api/ai/post-entry/route.ts` (auth → client → assemble → create → parse) |
| AI streaming | `src/app/api/ai/chat/route.ts` (ReadableStream, role-based prompts) |
| System prompts | `src/lib/ai/prompts/writing.ts` (Spanish, concise, JSON format rules) |
| Feed + filters | `src/components/journal/` (URL state, debounce, pagination) |
| Page structure | `src/app/(main)/escribir/page.tsx` (max-w-2xl, Suspense, server data) |
| Card styling | `rounded-lg border p-4 hover:bg-muted/30` |

## Verificación Final

```bash
npm run build    # Compilación sin errores
npm run lint     # Sin warnings
npm run dev      # Test manual: flujo completo aprender → banco → conexiones
```

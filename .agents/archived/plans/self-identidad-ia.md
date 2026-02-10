# Plan: Self + Identidad + Motor IA Básico

> Generado: 2026-02-10
> PRD Feature: "Self + Identidad + Motor IA básico (P0)"
> INITIAL: `.agents/initial/evolve-app.md` #2

## Contexto

Self es la home de Evolve — el retrato vivo del usuario. Es lo primero que ve al abrir la app. Aquí vive el sistema de identidad (declaraciones + votos diarios), la vista del retrato, y la primera integración con Claude API (el motor que ensambla el self.md como contexto dinámico).

Actualmente `src/app/(main)/page.tsx` es un stub con "En desarrollo". Toda la fundación está lista: auth, DB schema (9 tablas con Drizzle), navegación de 4 espacios, shadcn/ui base.

### Schema Fix Necesario

El INITIAL define `minimum_vote` como `text` ("cumplir mi rutina mañana/noche"), pero `schema.ts:68` lo implementó como `integer`. Esto se corrige en Phase 1 porque afecta directamente al sistema de identidad.

## Módulos Afectados

- `src/app/(main)/page.tsx` — Self page (reemplazar stub)
- `src/components/self/` — Componentes del retrato (NUEVO)
- `src/lib/data/` — Data access layer (NUEVO)
- `src/lib/actions/` — Server actions para mutaciones (NUEVO)
- `src/lib/ai/` — Motor IA: assembly, prompts, client (NUEVO)
- `src/app/api/ai/` — API routes para IA (NUEVO)
- `src/types/index.ts` — Tipos TypeScript (NUEVO)
- `src/db/schema.ts` — Fix minimumVote type

## Progress Tracking

**Status:** ✅ COMPLETE
**Current Phase:** Phase 6 (DONE)
**Total Phases:** 6

---

### Phase 1: Types + Data Layer + Schema Fix ✅ DONE

**Meta:** Crear tipos, funciones de acceso a datos, y server actions. Sin UI.

- [x] Task 1.1: Fix `minimumVote` en schema de `integer` a `text` (`src/db/schema.ts:68`)
- [x] Task 1.2: Crear `src/types/index.ts` — Tipos inferidos de Drizzle (`InferSelectModel`, `InferInsertModel`) + tipos derivados (`DeclarationWithVote`, `SelfPortraitData`, `UserContext`)
- [x] Task 1.3: Crear `src/lib/data/self.ts` — Funciones server-only:
  - `getUserProfile(userId)`
  - `getActiveDeclarationsWithVotes(userId, date)` — con cálculo de racha
  - `getActiveGoals(userId)` — position=0 activos
  - `getRecentPrinciples(userId, limit=5)` — con conexiones
  - `getActiveLeaks(userId)`
  - `getUserContext(userId)` — racha, último ritual, totales
  - `getSelfPortraitData(userId)` — orquestador
- [x] Task 1.4: Crear `src/lib/actions/declarations.ts` — Server Actions:
  - `createDeclaration(formData)` — max 1 nuclear activa
  - `updateDeclarationText(id, text)` — edición inline
  - `retireDeclaration(id, reason)` — desactivar
- [x] Task 1.5: Crear `src/lib/actions/votes.ts` — Server Actions:
  - `toggleVote(declarationId, date, voted)` — upsert
  - `updateVoteNote(voteId, note)`
- [x] Task 1.6: Crear `src/lib/actions/leaks.ts` — Server Actions:
  - `createLeak(formData)`
  - `updateLeak(id, data)`
  - `toggleLeakActive(id)`
- [x] Task 1.7: Push schema fix via SQL directo (drizzle-kit push tiene bug con CHECK constraints de Supabase)

**Validación:**
```bash
npm run build   # Tipos compilan sin errores
npm run lint    # Sin errores
```

**Notas:**
- Racha = días consecutivos hacia atrás donde TODAS las declaraciones activas fueron votadas
- Server actions usan `revalidatePath("/")` después de mutaciones
- Cada action verifica auth con `getUser()` + valida ownership
- `date` para votos viene del cliente (timezone del usuario): `new Date().toLocaleDateString('en-CA')`

---

### Phase 2: Self Page Layout + Declaraciones + Edición Inline ✅ DONE

**Meta:** Reemplazar stub con el retrato. Nuclear declaration prominente, lista de declaraciones con edición inline.

**shadcn components a instalar:**
```bash
npx shadcn@latest add separator badge skeleton dialog textarea collapsible tooltip
```

- [x] Task 2.1: Instalar shadcn components adicionales
- [x] Task 2.2: Crear `src/components/self/empty-state.tsx` — Componente reusable: icono + mensaje + CTA opcional
- [x] Task 2.3: Crear `src/components/self/self-skeleton.tsx` — Skeleton del Self page para Suspense
- [x] Task 2.4: Crear `src/components/self/nuclear-declaration.tsx` — Client Component:
  - Muestra declaración nuclear prominente (texto grande, centrado)
  - Click-to-edit: click en texto → input, Enter para guardar, Escape para cancelar
  - Empty state con CTA "Define tu declaración nuclear"
  - Llama `updateDeclarationText` / `createDeclaration` server action
- [x] Task 2.5: Crear `src/components/self/declaration-card.tsx` — Client Component:
  - Texto editable inline (mismo patrón que nuclear)
  - Badge de tipo (character=azul, behavior=verde)
  - Indicador de racha (número + icono)
  - Menú: editar, retirar
  - Placeholder para vote toggle (Phase 3)
- [x] Task 2.6: Crear `src/components/self/declarations-list.tsx` — Lista de declaraciones character + behavior
- [x] Task 2.7: Crear `src/components/self/add-declaration-form.tsx` — Formulario inline:
  - Input de texto + selector de tipo (character/behavior) + campo minimumVote (texto) + Save/Cancel
- [x] Task 2.8: Modificar `src/app/(main)/page.tsx` — Server Component:
  - Auth: `createClient()` → `getUser()` → userId
  - Fetch: `getSelfPortraitData(userId)`
  - Layout: NuclearDeclaration + DeclarationsList + secciones placeholder para fases siguientes
  - Suspense boundary con SelfSkeleton

**Validación:**
```bash
npm run dev    # Página carga, muestra empty states para usuario nuevo
npm run build  # Sin errores
```
- Login → ver Self page con empty states
- Crear declaración nuclear → aparece prominente
- Crear declaraciones character/behavior → aparecen en lista con badges
- Editar inline → actualización en DB
- Retirar declaración → desaparece de activas

---

### Phase 3: Votos Diarios + Secciones del Retrato ✅ DONE

**Meta:** Votación ultra-ligera + secciones read-only del retrato (goals, principles, leaks, context summary).

- [x] Task 3.1: Crear `src/components/self/vote-toggle.tsx` — Client Component:
  - Toggle tap/click: votado (check verde) / no-votado (círculo gris)
  - Optimistic update (toggle inmediato, revert on error)
  - Campo de nota opcional (icono "+" que expande a input de 1 línea)
  - Usa fecha local del cliente
- [x] Task 3.2: Integrar VoteToggle en declaration-card.tsx
- [x] Task 3.3: Crear `src/components/self/context-summary.tsx` — Stats grid:
  - Racha de votos, último ritual, principios totales, journal entries totales
  - Usa Card de shadcn
- [x] Task 3.4: Crear `src/components/self/goals-preview.tsx` — Read-only:
  - Lineal: nombre + barra de progreso + fecha meta
  - Exponencial: campo + semillas lanzadas + período
  - Empty state + link a `/objetivos`
- [x] Task 3.5: Crear `src/components/self/principles-preview.tsx` — Read-only:
  - Últimos 3-5: título + disciplina + fecha + badge de conexiones
  - Empty state + link a `/aprender`
- [x] Task 3.6: Crear `src/components/self/leaks-section.tsx` — Collapsible:
  - Header: "Fugas activas" + count + chevron
  - Cada fuga: descripción + fricción + efectividad
  - Edición inline + toggle activa/inactiva
  - Botón agregar fuga
- [x] Task 3.7: Actualizar `src/components/self/self-portrait.tsx` — Integrar todas las secciones

**Validación:**
```bash
npm run dev
npm run build
```
- Votar declaración → toggle instantáneo, verificar row en `votes`
- Desvotar → toggle reverso
- Agregar nota a voto
- Context summary muestra streak=0 (luego 1 después de votar)
- Goals/principles en empty state
- Leaks: agregar, editar, collapse/expand
- Todo responsive (mobile + desktop)

---

### Phase 4: Motor IA — self.md Assembly + Claude Client ✅ DONE

**Meta:** Motor de ensamblaje del contexto self.md + cliente Claude. Sin UI todavía.

- [x] Task 4.1: Instalar `@anthropic-ai/sdk` + agregar `ANTHROPIC_API_KEY` a `.env.local`
- [x] Task 4.2: Crear `src/lib/ai/client.ts` — Singleton Anthropic client (server-only)
- [x] Task 4.3: Crear `src/lib/ai/prompts/types.ts` — Tipos: `AiRole`, `AiInsightRequest`
- [x] Task 4.4: Crear `src/lib/ai/prompts/self.ts` — System prompt para rol Espejo/Narrador:
  - Reglas: reflejar con honestidad, confrontar con evidencia, celebrar con autenticidad
  - NUNCA juzgar, NUNCA sermonear
  - Conciso: 2-3 oraciones max
  - Responder en español
- [x] Task 4.5: Crear `src/lib/ai/assembly.ts` — `assembleSelfContext(userId): Promise<string>`:
  - Ensambla contexto estructurado del DB: identidad, objetivos, principios, fugas, contexto
  - Token-efficient: solo secciones con datos, límites (5 principios, 3 entries, ~2000 tokens)
  - Helper: `estimateTokens(text)`
- [x] Task 4.6: Crear `src/lib/ai/generate.ts` — `generateSelfInsight(userId): Promise<string | null>`:
  - Ensambla contexto → construye prompt → llama Claude API
  - Modelo: `claude-sonnet-4-5-20250929` (costo-eficiente para insights cortos)
  - Manejo graceful si no hay API key o falla la llamada → retorna null

**Validación:**
```bash
npm run build  # Todo compila
```
- Verificar que `assembleSelfContext` genera contexto estructurado para un usuario con datos
- Si hay API key: `generateSelfInsight` retorna insight relevante
- Sin API key: retorna null sin crash

---

### Phase 5: API Route + AI Insight en Self Page ✅ DONE

**Meta:** Endpoint de IA + componente de insight integrado en Self page (carga async, no bloquea render).

- [x] Task 5.1: Crear `src/app/api/ai/self-insight/route.ts` — POST endpoint:
  - Auth check con Supabase server client
  - Llama `generateSelfInsight(userId)`
  - Retorna `{ insight: string | null }`
- [x] Task 5.2: Crear `src/components/self/ai-insight.tsx` — Client Component:
  - Fetch async al montar (no bloquea page render)
  - Skeleton mientras carga
  - Card distintiva (borde/fondo diferente) con insight
  - Botón refresh para regenerar
  - Si insight=null o error: no muestra nada
  - Icono sparkles para indicar contenido IA
- [x] Task 5.3: Crear `src/app/api/ai/chat/route.ts` — Streaming endpoint (skeleton para futuro):
  - Auth check
  - Acepta `{ messages, role }` en body
  - Ensambla self.md context
  - Stream response de Claude con ReadableStream
  - Infraestructura para #3 (post-entry) y #5 (rituales)
- [x] Task 5.4: Integrar AiInsight en `src/components/self/self-portrait.tsx` — entre context summary y goals (leaks al final)

**Validación:**
```bash
npm run dev
npm run build
```
- Self page carga instantáneamente (datos del DB)
- AI insight card aparece después (async)
- Click "Refresh" → nuevo insight
- Sin API key: insight no aparece, sin errores
- POST a `/api/ai/self-insight` retorna 200
- POST sin auth retorna 401

---

### Phase 6: Rutinas Matutina/Nocturna + Polish ✅ DONE

**Meta:** Modos de rutina dentro de Self + polish visual.

- [x] Task 6.1: Crear `src/components/self/morning-routine.tsx` — Vista enfocada:
  - Muestra declaraciones para votación rápida (30 segundos target)
  - Toggle voto por cada una (reusa VoteToggle)
  - Botón "Listo" → vuelve a vista normal
  - Activado por botón en Self page
- [x] Task 6.2: Crear `src/components/self/night-routine.tsx` — Ultra-light:
  - Resumen: qué declaraciones votadas / no votadas
  - Input de nota 1 línea por declaración no votada (opcional)
  - CTA "Profundizar con IA" (disabled, conecta a AI chat futuro)
  - Botón "Listo"
- [x] Task 6.3: Polish visual:
  - Animación sutil en vote toggle (active:scale-90, transition)
  - Mensajes de empty state con personalidad
  - Fixed duplicate CTA in goals-preview
- [x] Task 6.4: Integrar botones de rutina en Self page (self-portrait.tsx)
  - routineMode state: none | morning | night
  - Botones "Rutina matutina" / "Rutina nocturna" con iconos Sun/Moon

**Validación final (test completo end-to-end):**
```bash
npm run dev
npm run build
npm run lint
```

Flujo completo:
1. Login usuario nuevo → Self page con empty states y CTAs
2. Crear declaración nuclear → aparece prominente
3. Agregar 2 character + 1 behavior → lista con badges y tipos
4. Votar todas → checkmarks verdes, optimistic update
5. Agregar nota a un voto
6. Agregar una fuga → aparece en sección collapsible
7. Context summary: racha=1, sin rituales, 0 principios, 0 entries
8. AI insight aparece (si API key configurada)
9. Modo rutina matutina → votación rápida → "Listo"
10. Modo rutina nocturna → resumen + notas → "Listo"
11. Editar declaración inline → verificar update
12. Retirar declaración → desaparece de activas
13. Refresh página → todo persiste
14. Mobile: todas las interacciones funcionan con touch

---

## Archivos a Crear

| Archivo | Phase |
|---------|-------|
| `src/types/index.ts` | 1 |
| `src/lib/data/self.ts` | 1 |
| `src/lib/actions/declarations.ts` | 1 |
| `src/lib/actions/votes.ts` | 1 |
| `src/lib/actions/leaks.ts` | 1 |
| `src/components/self/empty-state.tsx` | 2 |
| `src/components/self/self-skeleton.tsx` | 2 |
| `src/components/self/nuclear-declaration.tsx` | 2 |
| `src/components/self/declaration-card.tsx` | 2 |
| `src/components/self/declarations-list.tsx` | 2 |
| `src/components/self/add-declaration-form.tsx` | 2 |
| `src/components/self/vote-toggle.tsx` | 3 |
| `src/components/self/context-summary.tsx` | 3 |
| `src/components/self/goals-preview.tsx` | 3 |
| `src/components/self/principles-preview.tsx` | 3 |
| `src/components/self/leaks-section.tsx` | 3 |
| `src/lib/ai/client.ts` | 4 |
| `src/lib/ai/prompts/types.ts` | 4 |
| `src/lib/ai/prompts/self.ts` | 4 |
| `src/lib/ai/assembly.ts` | 4 |
| `src/lib/ai/generate.ts` | 4 |
| `src/app/api/ai/self-insight/route.ts` | 5 |
| `src/app/api/ai/chat/route.ts` | 5 |
| `src/components/self/ai-insight.tsx` | 5 |
| `src/components/self/morning-routine.tsx` | 6 |
| `src/components/self/night-routine.tsx` | 6 |

## Archivos a Modificar

| Archivo | Phase | Cambio |
|---------|-------|--------|
| `src/db/schema.ts` | 1 | Fix minimumVote: integer → text |
| `src/app/(main)/page.tsx` | 2,3,5,6 | Reemplazar stub con retrato completo |

## Dependencias a Instalar

| Paquete | Phase |
|---------|-------|
| shadcn: separator, badge, skeleton, dialog, textarea, collapsible, tooltip | 2 |
| `@anthropic-ai/sdk` | 4 |

## Env Vars a Agregar

| Variable | Phase |
|----------|-------|
| `ANTHROPIC_API_KEY` | 4 |

## Decisiones Clave

| Decisión | Por qué |
|----------|---------|
| Server Components para data, Client solo para interactividad | Patrón existente en `(main)/layout.tsx`. Minimiza JS en cliente |
| Server Actions para mutaciones (no API routes) | Patrón idiomático de Next.js App Router para forms/mutations |
| API route solo para IA (POST `/api/ai/*`) | Llamadas IA son async y lentas. Self page renderiza con datos, insight se agrega async |
| Optimistic updates para votos | Votación debe sentirse instantánea — es la interacción más frecuente |
| Rutinas como modos de vista, no páginas separadas | Todo en Self (home). Sin navegación adicional |
| Modelo `claude-sonnet-4-5-20250929` para insights | Costo-eficiente para insights cortos. Opus para conversaciones profundas (futuro) |
| `users.nuclearDeclaration` ignorado — source of truth es `identity_declarations` con type=nuclear | Evita duplicación. El campo en users queda como legacy |

## Riesgos

1. **Timezone de votos**: `votes.date` necesita fecha local del usuario, no UTC. El cliente envía `new Date().toLocaleDateString('en-CA')` (formato YYYY-MM-DD)
2. **Schema no pusheado**: Verificar `npx drizzle-kit push` al inicio de Phase 1
3. **API key ausente**: Todas las features IA degradan gracefully (retornan null, no crashean)
4. **Nuclear constraint**: Solo 1 nuclear activa. Server action rechaza si ya existe — usuario debe retirar la anterior primero

# Plan: Escritura + Journal

> Generado: 2026-02-10
> PRD Feature: "Escritura + Journal (P0)"
> INITIAL: `.agents/initial/evolve-app.md` #3

## Context

Escribir es la interaccion diaria principal de Evolve: el espacio sagrado donde el usuario escribe libremente sin friccion. Sin selector de tipo previo. La IA es silenciosa durante la escritura. Solo despues de terminar, si el usuario quiere, ofrece 2-3 insights. Con el tiempo (200+ entries), el usuario necesita navegar su pensamiento: feed cronologico, busqueda, filtros, momentos ancla.

Las bases ya existen: tabla `journalEntries` en el schema, motor IA con self.md assembly, patron de streaming, componentes shadcn/ui, navegacion de 4 espacios con `/escribir` como stub.

## Modulos Afectados

- `src/app/(main)/escribir/` — Paginas: feed, nueva entrada, detalle
- `src/components/editor/` — Editor Tiptap para journaling
- `src/components/journal/` — Feed, cards, filtros, insights panel
- `src/lib/data/journal.ts` — Queries de datos
- `src/lib/actions/entries.ts` — Server actions CRUD
- `src/app/api/ai/post-entry/` — Endpoint IA post-entry
- `src/lib/ai/prompts/writing.ts` — Prompts del testigo

## Progress Tracking

**Status:** COMPLETED
**Current Phase:** All phases done
**Total Phases:** 4

---

### Phase 1: Editor + Save + Feed Basico — ✅ DONE

**Goal:** El usuario puede escribir en un editor rich text, guardar, y ver sus entradas en un feed.

#### Task 1.1: Instalar Tiptap ✅
- `npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-placeholder @tiptap/pm`
- Tiptap sobre Novel: mas control, headless, bundle ligero, alineado con "espacio sagrado" minimal

#### Task 1.2: Utilidades de texto ✅
- **Archivo:** `src/lib/utils.ts` (modificar)
- Agregar `stripHtml(html: string): string` y `truncate(text: string, length: number): string`
- Estos se usan en cards del feed y para enviar texto limpio a la IA

#### Task 1.3: Data queries — `src/lib/data/journal.ts` (crear) ✅
- Patron: seguir `src/lib/data/self.ts` (import "server-only", Drizzle queries)
- `getJournalEntries(userId, limit=20, offset=0)` — feed cronologico desc
- `getJournalEntry(userId, entryId)` — entrada individual
- `getJournalEntryCount(userId)` — para paginacion

#### Task 1.4: Server actions — `src/lib/actions/entries.ts` (crear) ✅
- Patron: seguir `src/lib/actions/declarations.ts` (getAuthUserId helper, validacion, revalidatePath)
- `createEntry(content: string): Promise<string>` — retorna id
- `updateEntry(id, content)` — para edicion
- `deleteEntry(id)` — con verificacion de ownership

#### Task 1.5: Editor component — `src/components/editor/journal-editor.tsx` (crear) ✅
- `"use client"` con Tiptap
- Extensions: StarterKit (bold, italic, headings 1-3, lists, blockquote) + Placeholder
- Props: `content?`, `onChange?`, `editable?`, `autoFocus?`
- Sin toolbar (distraction-free). Formatting via shortcuts (Cmd+B, Cmd+I)
- Styling: `prose prose-sm dark:prose-invert` para el contenido
- CSS placeholder en `src/app/globals.css`: estilo `.tiptap p.is-editor-empty:first-child::before`
- Contenido almacenado como HTML en columna `content`

#### Task 1.6: Form nueva entrada — `src/components/journal/new-entry-form.tsx` (crear) ✅
- `"use client"` — renderiza JournalEditor + boton "Guardar"
- Estado: `content` string del editor onChange
- `useTransition()` para llamar `createEntry`
- On success: `router.push(/escribir/${id}?new=true)`
- Boton "Cancelar" vuelve a `/escribir`
- `beforeunload` handler para contenido sin guardar

#### Task 1.7: Pagina nueva entrada — `src/app/(main)/escribir/nueva/page.tsx` (crear) ✅
- Server component shell simple
- Renderiza `NewEntryForm`
- Patron de pagina: `mx-auto max-w-2xl`

#### Task 1.8: Entry card — `src/components/journal/entry-card.tsx` (crear) ✅
- Preview: texto plano truncado (stripHtml + truncate ~150 chars)
- Fecha relativa (Hoy, Ayer, fecha)
- Link a `/escribir/[id]`
- Minimal en Phase 1, se enriquece en Phase 2

#### Task 1.9: Pagina feed — `src/app/(main)/escribir/page.tsx` (modificar) ✅
- Reemplazar stub
- Server component con Suspense + skeleton
- Fetch entries via `getJournalEntries(userId)`
- Boton "Nueva entrada" prominente (Plus icon, link a `/escribir/nueva`)
- Empty state si no hay entradas
- Lista de EntryCards

#### Task 1.10: Actualizar assembly.ts para HTML ✅
- **Archivo:** `src/lib/ai/assembly.ts` (modificar)
- En la seccion de "Escritura reciente", hacer `stripHtml()` del content antes de truncar
- Importar `stripHtml` de utils

**Validacion Phase 1:**
```bash
npm run build  # sin errores
npm run lint   # sin errores
```
- Navegar a `/escribir` → muestra empty state + boton "Nueva entrada"
- Click "Nueva entrada" → navega a `/escribir/nueva` → editor funcional
- Escribir texto con formato (bold, headings) → funciona
- Click "Guardar" → guarda, redirige a feed
- Feed muestra la entrada con preview y fecha

---

### Phase 2: Detalle de Entrada + Edicion + Polish del Feed — ✅ DONE

**Goal:** Ver entrada individual con formato completo. Editar y eliminar. Feed pulido con badges y skeletons.

#### Task 2.1: Types adicionales — `src/types/index.ts` (modificar) ✅
- Agregar `JournalAiInsights`, `JournalInsight`, `JournalInsightType` (para Phase 3 pero definir ahora)

```typescript
export type JournalInsightType = "pattern" | "connection" | "question";
export type JournalInsight = { type: JournalInsightType; content: string };
export type JournalAiInsights = {
  insights: JournalInsight[];
  suggestedType: JournalEntry["type"] | null;
  suggestedTypeReason: string | null;
};
```

#### Task 2.2: Entry type badge — `src/components/journal/entry-type-badge.tsx` (crear) ✅
- Colores semanticos por tipo:
  - reflection: violet, idea: amber, vent: red, essay: blue, question: green
- Usa Badge de shadcn con clases de color
- Texto en espanol: Reflexion, Idea, Desahogo, Ensayo, Pregunta

#### Task 2.3: Entry detail page — `src/app/(main)/escribir/[id]/page.tsx` (crear) ✅
- Server component: fetch entry con `getJournalEntry`, `notFound()` si no existe
- Pasa a `EntryDetail` client component

#### Task 2.4: Entry detail component — `src/components/journal/entry-detail.tsx` (crear) ✅
- Render entry con JournalEditor `editable={false}` (read-only, preserva formato)
- Fecha, type badge si tiene
- Boton "Editar": toggle a modo edicion (editable=true, muestra save/cancel)
- Edicion: llama `updateEntry` server action
- Boton "Eliminar": Dialog de confirmacion (patron de `retireDeclaration`)
- Eliminar: llama `deleteEntry`, redirige a `/escribir`
- Link "Volver" a `/escribir`

#### Task 2.5: Entries feed component — `src/components/journal/entries-feed.tsx` (crear) ✅
- Recibe `entries: JournalEntry[]`
- Mapea a EntryCards
- Header con conteo ("N entradas")

#### Task 2.6: Enriquecer entry-card ✅
- Agregar type badge
- Icono de ancla si `isAnchor`
- Fecha con formato relativo completo

#### Task 2.7: Skeleton components — `src/components/journal/journal-skeleton.tsx` (crear) ✅
- Skeleton para feed (3-4 cards placeholder)
- Skeleton para detalle
- Patron: seguir `SelfSkeleton`

#### Task 2.8: Wire Suspense en paginas ✅
- Escribir page: Suspense con JournalSkeleton
- Detail page: Suspense con skeleton de detalle

**Validacion Phase 2:**
```bash
npm run build
npm run lint
```
- Feed muestra entries con badges de tipo y anclas
- Click en entry → navega a detalle, formato rich text preservado
- Editar → toggle a modo edicion, guardar persiste cambios
- Eliminar → dialog de confirmacion, elimina y redirige
- Loading states: skeletons se muestran durante carga

---

### Phase 3: IA Post-Entry Insights — ✅ DONE

**Goal:** Despues de guardar, la IA ofrece reflexion opt-in. Insights estructurados. Sugerencia de tipo.

#### Task 3.1: Prompts de escritura — `src/lib/ai/prompts/writing.ts` (crear) ✅
- Patron: seguir `src/lib/ai/prompts/self.ts`
- `WRITING_SYSTEM_PROMPT`: rol testigo, reglas (espanol, 2-3 insights, formato JSON, no juzgar)
- `buildPostEntryPrompt(selfContext, entryContent)`: construye prompt con self.md + texto de la entrada
- Formato de respuesta JSON: `{ insights: [...], suggestedType, suggestedTypeReason }`

#### Task 3.2: Server actions extras — `src/lib/actions/entries.ts` (modificar) ✅
- `updateEntryType(id, type)` — acepta sugerencia de tipo
- `updateEntryInsights(id, insights)` — persiste insights en jsonb

#### Task 3.3: API route post-entry — `src/app/api/ai/post-entry/route.ts` (crear) ✅
- Patron: seguir `src/app/api/ai/self-insight/route.ts`
- Auth check, get Claude client
- Recibe `{ entryContent }` (texto plano, sin HTML)
- Ensambla selfContext con `assembleSelfContext(userId)`
- Llama Claude con WRITING_SYSTEM_PROMPT + buildPostEntryPrompt
- Parsea JSON de respuesta, fallback a insights vacios si falla
- Retorna JSON: `{ insights, suggestedType, suggestedTypeReason }`

#### Task 3.4: AI insights panel — `src/components/journal/ai-insights-panel.tsx` (crear) ✅
- `"use client"` component
- Props: `entryId`, `entryContent` (plain text), `existingInsights`
- Si `existingInsights` existe → renderiza directamente (read-only)
- Si no existe → muestra boton "Reflexionar con IA?" (Sparkles icon)
- Si `?new=true` en URL → CTA mas prominente: "Acabas de escribir. Quieres reflexionar?"
- Click → fetch `/api/ai/post-entry` → skeleton durante carga → muestra insights
- Cada insight con icono: pattern=TrendingUp, connection=Link2, question=HelpCircle
- Sugerencia de tipo al final: "[Type badge]. Marcar asi?" + Aceptar/Ignorar
- Aceptar tipo → `updateEntryType` server action
- Guardar insights → `updateEntryInsights` server action (auto, al recibir respuesta)

#### Task 3.5: Integrar panel en detalle ✅
- En `entry-detail.tsx`: agregar `AiInsightsPanel` debajo del contenido
- Pasar `entryId`, `stripHtml(content)`, `aiInsights`

**Validacion Phase 3:**
```bash
npm run build
npm run lint
```
- Guardar nueva entrada → redirige a detalle con `?new=true`
- Boton "Reflexionar con IA?" visible
- Click → skeleton → insights aparecen (pattern, connection, question)
- Sugerencia de tipo con Aceptar/Ignorar funciona
- Aceptar tipo → badge se actualiza
- Refresh pagina → insights persisten (desde DB)
- Entrada vieja con insights → los muestra sin boton de re-fetch

---

### Phase 4: Busqueda, Filtros y Anclas — ✅ DONE

**Goal:** Navegar 200+ entries con busqueda de texto, filtros por tipo/fecha, y sistema de anclas.

#### Task 4.1: Queries con filtros — `src/lib/data/journal.ts` (modificar) ✅
- Agregar tipo `JournalFilters` a types o inline:
  `{ search?, type?, dateFrom?, dateTo?, anchorsOnly? }`
- `getFilteredJournalEntries(userId, filters, limit, offset)` — query dinamica
- Search: `ilike` sobre columna `content` (texto presente en HTML, funciona para MVP)
- Type: `eq` sobre type enum
- Dates: `gte`/`lte` sobre createdAt
- Anchors: `eq(isAnchor, true)`

#### Task 4.2: Filtros UI — `src/components/journal/entry-filters.tsx` (crear) ✅
- `"use client"` component
- Search input con debounce ~300ms
- Dropdown tipo (Todos, Reflexion, Idea, Desahogo, Ensayo, Pregunta)
- Toggle "Solo anclas" (Star icon)
- Usa `useSearchParams` + `useRouter` para URL params (filtros persistentes, compartibles)
- Actualiza URL → server component re-fetches

#### Task 4.3: Pagina feed con searchParams — `src/app/(main)/escribir/page.tsx` (modificar) ✅
- Leer `searchParams` en server component
- Pasar a `getFilteredJournalEntries()`
- Renderizar filtros + feed filtrado

#### Task 4.4: Anchor toggle — `src/lib/actions/entries.ts` (modificar) ✅
- `toggleAnchor(id)` — server action, toggle isAnchor

#### Task 4.5: Anchor UI ✅
- En `entry-detail.tsx`: boton Star para toggle anchor, `useTransition()` + `toggleAnchor`
- En `entry-card.tsx`: icono Star si `isAnchor`

#### Task 4.6: Paginacion ✅
- Boton "Cargar mas" al final del feed
- Usa `offset` search param
- Load more agrega entries al feed existente

**Validacion Phase 4:**
```bash
npm run build
npm run lint
```
- Buscar texto → filtra correctamente
- Filtrar por tipo → solo entradas de ese tipo
- Toggle "Solo anclas" → solo anclas
- Combinar filtros funciona
- Toggle anchor en detalle → estrella cambia, aparece en feed
- "Cargar mas" → carga siguiente batch
- Filtros en URL → refresh preserva filtros

---

## Archivos a Crear/Modificar (Resumen)

| # | Archivo | Accion | Phase |
|---|---------|--------|-------|
| 1 | `package.json` | Modificar (Tiptap deps) | 1 |
| 2 | `src/lib/utils.ts` | Modificar (+stripHtml, +truncate) | 1 |
| 3 | `src/lib/data/journal.ts` | Crear | 1, 4 |
| 4 | `src/lib/actions/entries.ts` | Crear | 1, 3, 4 |
| 5 | `src/components/editor/journal-editor.tsx` | Crear | 1 |
| 6 | `src/app/globals.css` | Modificar (+Tiptap placeholder CSS) | 1 |
| 7 | `src/components/journal/new-entry-form.tsx` | Crear | 1 |
| 8 | `src/app/(main)/escribir/nueva/page.tsx` | Crear | 1 |
| 9 | `src/components/journal/entry-card.tsx` | Crear | 1, 2 |
| 10 | `src/app/(main)/escribir/page.tsx` | Modificar | 1, 4 |
| 11 | `src/lib/ai/assembly.ts` | Modificar (+stripHtml en entries) | 1 |
| 12 | `src/types/index.ts` | Modificar (+Journal AI types) | 2 |
| 13 | `src/components/journal/entry-type-badge.tsx` | Crear | 2 |
| 14 | `src/app/(main)/escribir/[id]/page.tsx` | Crear | 2 |
| 15 | `src/components/journal/entry-detail.tsx` | Crear | 2, 3, 4 |
| 16 | `src/components/journal/entries-feed.tsx` | Crear | 2 |
| 17 | `src/components/journal/journal-skeleton.tsx` | Crear | 2 |
| 18 | `src/lib/ai/prompts/writing.ts` | Crear | 3 |
| 19 | `src/app/api/ai/post-entry/route.ts` | Crear | 3 |
| 20 | `src/components/journal/ai-insights-panel.tsx` | Crear | 3 |
| 21 | `src/components/journal/entry-filters.tsx` | Crear | 4 |

## Patrones Clave a Reusar

| Patron | Archivo de referencia |
|--------|-----------------------|
| Server actions (auth, validation, revalidate) | `src/lib/actions/declarations.ts` |
| Data queries ("server-only", Drizzle, Promise.all) | `src/lib/data/self.ts` |
| Page con Suspense + skeleton | `src/app/(main)/page.tsx` |
| Client component con useTransition | `src/components/self/declaration-card.tsx` |
| Dialog de confirmacion (eliminar) | `src/components/self/declaration-card.tsx` (retireDeclaration) |
| AI API route (auth, Claude client) | `src/app/api/ai/self-insight/route.ts` |
| System prompt + builder function | `src/lib/ai/prompts/self.ts` |
| self.md assembly | `src/lib/ai/assembly.ts` |

## Notas

- **Editor Tiptap** sobre Novel: mas control, headless, bundle ligero. StarterKit + Placeholder es suficiente.
- **Contenido como HTML**: se almacena en columna `content`. Para IA y previews, se stripea HTML a texto plano.
- **assembly.ts necesita update**: la seccion "Escritura reciente" ya incluye content de entries raw — al guardar HTML, hay que stripear antes de incluir en self.md context.
- **Posible issue SSR de Tiptap**: si Next.js intenta render en server, usar `next/dynamic` con `ssr: false`. Monitorear en Task 1.5.
- **Busqueda en HTML**: `ilike` sobre content HTML funciona para MVP porque el texto esta presente. Busqueda semantica con embeddings es backlog.

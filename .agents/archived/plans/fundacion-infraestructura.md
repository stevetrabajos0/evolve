# Plan: Fundación + Infraestructura

> Generado: 2026-02-10
> PRD Feature: "Fundación + Infraestructura (P0)"
> INITIAL: `.agents/initial/evolve-app.md` #1

## Context

Evolve es un proyecto **completamente nuevo** — no existe código, ni package.json, ni directorio src/. Solo hay documentación (CLAUDE.md, PRD.md, INITIAL) y `.env.local` con credenciales de Supabase.

El proyecto Supabase ya está creado (ID: `sbbcgtgfsacfdgrrkzls`, us-east-1). Las variables de entorno ya existen en `.env.local`.

Este plan crea toda la infraestructura: proyecto Next.js 15, schema de base de datos con Drizzle, autenticación con Supabase, y el shell de navegación con los 4 espacios.

## Progress Tracking

**Status:** ✅ COMPLETED (2026-02-10)
**Current Phase:** All Done
**Total Phases:** 4

---

## Phase 1: Project Scaffolding ✅ DONE

Crear el proyecto Next.js 15 con todas las dependencias y configuración base.

### Tasks

- [x] **1.1** Crear proyecto Next.js 15 con App Router
  ```bash
  npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --turbopack
  ```
  > Nota: ejecutar desde `/Users/estebanmontano/Desktop/Proyectos/evolve`. Si pregunta por sobreescribir archivos existentes, aceptar (solo hay docs).

- [x] **1.2** Instalar dependencias core
  ```bash
  npm install @supabase/supabase-js @supabase/ssr drizzle-orm postgres dotenv
  npm install -D drizzle-kit @types/node
  ```

- [x] **1.3** Inicializar shadcn/ui
  ```bash
  npx shadcn@latest init
  ```
  Opciones: New York style, Zinc base color, CSS variables sí.

- [x] **1.4** Instalar componentes shadcn base necesarios
  ```bash
  npx shadcn@latest add button input label card tabs avatar
  ```

- [x] **1.5** Crear estructura de carpetas
  ```
  src/
  ├── app/
  │   ├── (main)/           # Rutas protegidas
  │   │   ├── escribir/
  │   │   ├── aprender/
  │   │   └── objetivos/
  │   └── (auth)/           # Login, signup
  │       ├── login/
  │       └── signup/
  ├── components/
  │   ├── ui/               # (ya creado por shadcn)
  │   └── layout/           # Header, nav, etc.
  ├── db/                   # Drizzle schema
  ├── lib/
  │   └── supabase/         # Clients + helpers
  └── types/                # TypeScript types
  ```

- [x] **1.6** Configurar `drizzle.config.ts` en root
  ```typescript
  import { defineConfig } from "drizzle-kit";

  export default defineConfig({
    schema: "./src/db/schema.ts",
    out: "./src/db/migrations",
    dialect: "postgresql",
    dbCredentials: {
      url: process.env.DATABASE_URL!,
    },
  });
  ```

- [x] **1.7** Verificar que `.env.local` tiene las 4 variables requeridas:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `DATABASE_URL`

- [x] **1.8** Actualizar `.gitignore` para incluir patterns de Next.js (node_modules, .next, etc.)

### Validación Phase 1
```bash
npm run dev   # Debe arrancar sin errores en localhost:3000
npm run build # Debe compilar exitosamente
```

---

## Phase 2: Database Schema + RLS ✅ DONE

Definir el schema completo de Drizzle (9 tablas, 6 enums) y configurar Row-Level Security.

### Tasks

- [x] **2.1** Crear `src/db/schema.ts` con el schema completo de Drizzle

  **Enums:**
  - `declaration_type`: nuclear, character, behavior
  - `goal_type`: linear, exponential
  - `principle_mode`: free, directed
  - `entry_type`: reflection, idea, vent, essay, question
  - `connection_entity_type`: principle, goal, declaration, entry
  - `ritual_type`: daily_morning, daily_night, weekly, monthly

  **Tablas (9):**
  1. `users` — id (uuid, default gen_random_uuid), email, name, nuclear_declaration, current_context (jsonb), created_at
  2. `identity_declarations` — id, user_id (FK), type (enum), text, minimum_vote, is_active, created_at, retired_at, retirement_reason
  3. `votes` — id, user_id (FK), declaration_id (FK), date, voted (boolean), note
  4. `goals` — id, user_id (FK), type (enum), declaration_id (FK), is_active, position (int default 0), created_at, completed_at, abandoned_at, completion_learning, abandonment_reason + campos lineales (destination, target_date, main_lever, current_metric, target_metric) + campos exponenciales (field, seed_description, volume_target, commitment_period, commitment_start, signal_to_observe, seeds_launched default 0)
  5. `principles` — id, user_id (FK), title, discipline, content, reflection, learned_at, mode (enum)
  6. `journal_entries` — id, user_id (FK), content, type (enum nullable), ai_insights (jsonb), is_anchor (default false), created_at, updated_at
  7. `connections` — id, user_id (FK), source_type (enum), source_id (uuid), target_type (enum), target_id (uuid), synthesis, created_at
  8. `leaks` — id, user_id (FK), description, friction, effectiveness, is_active, created_at
  9. `rituals` — id, user_id (FK), type (enum), date, completed (boolean), conversation (jsonb), insights (jsonb)

  > Todas las tablas usan uuid como PK con `gen_random_uuid()`. Timestamps con `defaultNow()`.

- [x] **2.2** Crear `src/db/index.ts` — conexión a DB con drizzle + postgres
  ```typescript
  import { drizzle } from "drizzle-orm/postgres-js";
  import postgres from "postgres";
  import * as schema from "./schema";

  const connectionString = process.env.DATABASE_URL!;
  const client = postgres(connectionString);
  export const db = drizzle(client, { schema });
  ```

- [x] **2.3** Push schema a Supabase
  ```bash
  npx drizzle-kit push
  ```

- [x] **2.4** Crear `src/db/rls-policies.sql` con políticas RLS
  - Habilitar RLS en todas las tablas
  - Política base: `user_id = auth.uid()` para SELECT, INSERT, UPDATE, DELETE
  - La tabla `users` usa `id = auth.uid()`
  - Documentar que se debe ejecutar manualmente en Supabase SQL Editor

- [x] **2.5** Crear trigger para sincronizar `auth.users` → `public.users`
  En el mismo archivo SQL:
  ```sql
  -- Trigger: cuando se crea un usuario en auth, insertar en public.users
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
  ```

### Validación Phase 2
```bash
npx drizzle-kit push          # Schema sincronizado sin errores
npx drizzle-kit studio        # Verificar tablas en browser
npm run build                 # Proyecto compila con schema
```
Además: ejecutar `rls-policies.sql` en Supabase SQL Editor y verificar que RLS está habilitado.

---

## Phase 3: Autenticación ✅ DONE

Configurar Supabase Auth con `@supabase/ssr` para Next.js App Router.

### Tasks

- [x] **3.1** Crear `src/lib/supabase/client.ts` — cliente browser
  ```typescript
  import { createBrowserClient } from "@supabase/ssr";

  export function createClient() {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  ```

- [x] **3.2** Crear `src/lib/supabase/server.ts` — cliente server (Server Components, Route Handlers)
  Usa `createServerClient` de `@supabase/ssr` con cookies de Next.js.
  > IMPORTANTE: usar `getUser()` para verificar auth, NO `getSession()` (puede ser spoofed).

- [x] **3.3** Crear `src/lib/supabase/middleware.ts` — utilidad para middleware
  - Refresca sesión en cada request
  - Lee/escribe cookies
  - Lógica de protección de rutas:
    - Si no auth y ruta es `/(main)/*` → redirect a `/login`
    - Si auth y ruta es `/(auth)/*` → redirect a `/`

- [x] **3.4** Crear `src/middleware.ts` (root) — Next.js middleware
  - Importa la utilidad de 3.3
  - Matcher: excluir `_next/static`, `_next/image`, `favicon.ico`, archivos estáticos

- [x] **3.5** Crear `src/app/(auth)/login/page.tsx` — página de login
  - Client component con formulario: email + password
  - Llama a `supabase.auth.signInWithPassword()`
  - Redirect a `/` on success
  - Muestra errores
  - Link a `/signup`
  - Diseño limpio con shadcn Card + Input + Button

- [x] **3.6** Crear `src/app/(auth)/signup/page.tsx` — página de signup
  - Client component: email + password + name
  - Llama a `supabase.auth.signUp()` con metadata `{ name }`
  - Mensaje de confirmación de email (o redirect si email confirm está deshabilitado)
  - Link a `/login`

- [x] **3.7** Crear `src/app/(auth)/layout.tsx` — layout auth
  - Centrado, minimal, sin nav
  - Logo/nombre "Evolve" arriba

- [x] **3.8** Crear `src/app/auth/callback/route.ts` — callback para confirmar email
  - Exchange code por session
  - Redirect a `/`

### Validación Phase 3
```bash
npm run dev
```
- Navegar a `/login` → ver formulario
- Navegar a `/signup` → crear cuenta → verificar que se crea en Supabase Auth Y en `public.users`
- Login → redirect a `/`
- Navegar a `/` sin auth → redirect a `/login`
- Logout → redirect a `/login`

---

## Phase 4: App Shell + Navegación ✅ DONE

Crear el layout principal con navegación de 4 espacios y páginas placeholder.

### Tasks

- [x] **4.1** Crear `src/components/layout/bottom-nav.tsx` — navegación inferior
  - Client component (necesita usePathname)
  - 4 items: Self (home), Escribir (pen), Aprender (book), Objetivos (target)
  - Rutas: `/`, `/escribir`, `/aprender`, `/objetivos`
  - Item activo resaltado
  - Iconos de Lucide React (ya incluido con shadcn)
  - Fijo al bottom en mobile, sidebar en desktop (responsive)

- [x] **4.2** Crear `src/components/layout/header.tsx` — header
  - Nombre "Evolve" a la izquierda
  - Avatar/botón de usuario a la derecha
  - Botón de logout en dropdown

- [x] **4.3** Crear `src/app/(main)/layout.tsx` — layout protegido
  - Server component
  - Verifica auth con `getUser()` (defense-in-depth, middleware ya protege)
  - Renderiza Header + children + BottomNav
  - Pasa user data a los componentes que lo necesiten

- [x] **4.4** Crear páginas placeholder para los 4 espacios:
  - `src/app/(main)/page.tsx` — Self (home): "Self — Tu retrato vivo"
  - `src/app/(main)/escribir/page.tsx` — "Escribir — Tu espacio sagrado"
  - `src/app/(main)/aprender/page.tsx` — "Aprender — Principios esenciales"
  - `src/app/(main)/objetivos/page.tsx` — "Objetivos — Lo que construyes"
  - Cada uno muestra título + descripción breve + indicación de que está en desarrollo

- [x] **4.5** Crear `src/app/layout.tsx` — root layout
  - Fuente: Inter (o Geist, la que venga con create-next-app)
  - Metadata: title "Evolve", description
  - ThemeProvider si shadcn lo requiere

- [x] **4.6** Limpiar archivos default de create-next-app
  - Remover contenido default de page.tsx
  - Limpiar globals.css (dejar solo Tailwind directives + shadcn variables)
  - Remover assets innecesarios

### Validación Phase 4
```bash
npm run dev
npm run build
npm run lint
```
- Login → ver header con "Evolve" + avatar
- Ver navegación de 4 espacios en bottom (mobile)
- Click en cada espacio → navega correctamente, item activo resaltado
- Logout → redirect a login
- Responsive: funciona en mobile y desktop

---

## Archivos a Crear

| Archivo | Propósito |
|---------|-----------|
| `drizzle.config.ts` | Config de Drizzle Kit |
| `src/db/schema.ts` | Schema completo (9 tablas, 6 enums) |
| `src/db/index.ts` | Conexión DB + export drizzle client |
| `src/db/rls-policies.sql` | RLS policies + trigger de user sync |
| `src/lib/supabase/client.ts` | Supabase browser client |
| `src/lib/supabase/server.ts` | Supabase server client |
| `src/lib/supabase/middleware.ts` | Auth refresh + route protection logic |
| `src/middleware.ts` | Next.js middleware entry |
| `src/app/(auth)/layout.tsx` | Auth pages layout |
| `src/app/(auth)/login/page.tsx` | Login page |
| `src/app/(auth)/signup/page.tsx` | Signup page |
| `src/app/auth/callback/route.ts` | Email confirmation callback |
| `src/app/layout.tsx` | Root layout (modificar) |
| `src/app/(main)/layout.tsx` | Protected layout + nav |
| `src/app/(main)/page.tsx` | Self placeholder |
| `src/app/(main)/escribir/page.tsx` | Escribir placeholder |
| `src/app/(main)/aprender/page.tsx` | Aprender placeholder |
| `src/app/(main)/objetivos/page.tsx` | Objetivos placeholder |
| `src/components/layout/bottom-nav.tsx` | Bottom navigation |
| `src/components/layout/header.tsx` | App header |

## Notas

- **No deploy a Vercel en este plan.** El deploy requiere configurar variables de entorno en Vercel y puede hacerse como paso separado cuando el app shell esté funcional.
- **RLS policies se ejecutan manualmente** en Supabase SQL Editor después de Phase 2. El archivo SQL queda como referencia.
- **El schema incluye TODAS las tablas** aunque solo se usen en fases posteriores (#2-#5). Esto evita migrations complejas después.
- **shadcn/ui components** se agregan más según se necesiten en implementaciones futuras.
- **Editor (Tiptap/Novel)** NO se instala aquí — eso es parte de #3 Escritura.
- Referencia INITIAL usada: `.agents/initial/evolve-app.md` sección #1 + Modelo de Datos Completo.

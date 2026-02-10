# Evolve - CLAUDE.md

## Tech Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Language | TypeScript | 5.x |
| Framework | Next.js (App Router) | 15.x |
| Database | Supabase (PostgreSQL) | - |
| ORM | Drizzle | latest |
| AI | Claude API (Anthropic SDK) | latest |
| UI | Tailwind CSS + shadcn/ui | latest |
| Editor | Tiptap o Novel | TBD |
| Deploy | Vercel | - |

---

## Infraestructura

| Recurso | Detalle |
|---------|---------|
| Repo | `https://github.com/stevetrabajos0/evolve` |
| Supabase Project | `sbbcgtgfsacfdgrrkzls` (region: us-east-1) |
| DB Connection | Transaction Pooler (serverless-friendly) |
| Credentials | `.env.local` (gitignored, NUNCA commitear) |

### Variables de Entorno Requeridas (.env.local)

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
```

> Las keys reales están en `.env.local`. Este archivo solo documenta qué variables se necesitan.

---

## Estructura del Proyecto

```
src/
├── app/              # Next.js App Router (pages, layouts, API routes)
│   ├── (main)/       # Rutas protegidas (Self, Escribir, Aprender, Objetivos)
│   ├── (auth)/       # Login, signup
│   └── api/          # API routes (AI endpoints)
├── components/       # React components
│   ├── ui/           # shadcn/ui base components
│   ├── self/         # Self/home components
│   ├── editor/       # Journal editor
│   ├── journal/      # Feed, filtros, entry cards
│   ├── learn/        # Aprendizaje components
│   ├── principles/   # Banco de principios
│   ├── connections/  # Sistema de conexiones
│   ├── goals/        # Objetivos
│   └── rituals/      # Rituales conversacionales
├── db/               # Drizzle schema, migrations
├── lib/              # Shared utilities
│   ├── supabase/     # Supabase client, auth helpers
│   └── ai/           # AI engine: self.md assembly, prompts, Claude client
└── types/            # TypeScript types
```

---

## Módulos Principales

| Módulo | Path | Propósito |
|--------|------|-----------|
| Self (Home) | `src/app/(main)/page.tsx` | Retrato vivo: identidad, votos, contexto |
| Escribir | `src/app/(main)/escribir/` | Journal libre + AI post-entry insights |
| Aprender | `src/app/(main)/aprender/` | Principios multidisciplinarios + reflexión |
| Objetivos | `src/app/(main)/objetivos/` | Goals linear/exponencial + cola de espera |
| AI Engine | `src/lib/ai/` | self.md assembly, prompts, Claude API |
| DB Schema | `src/db/` | Drizzle schema |

> Para entender un módulo: leer su código directamente.

---

## Comandos

```bash
npm run dev      # Development
npm run build    # Build
npm run lint     # Lint
npx drizzle-kit push   # Push schema changes
npx drizzle-kit studio # DB explorer
```

---

## Decisiones de Diseño (vigentes)

| Decisión | Por qué |
|----------|---------|
| 4 espacios: Self, Escribir, Aprender, Objetivos | Navegación limpia. Rituales = eventos. Reflexión = integrada. Identidad = en Self |
| self.md = contexto dinámico ensamblado del DB | No es archivo literal. Se arma antes de cada interacción con IA |
| Escritura sin selector de tipo previo | Pensar primero, categorizar después |
| Ritual nocturno ultra-light por default | Votaste? sí/no + nota. Profundidad opt-in |
| Modo libre con aleatoriedad real | Evita echo chamber en principios |
| Rituales conversacionales, no formularios | IA guía con datos reales del self.md |
| Rutinas vs Insights separados | Diferente peso emocional y origen |
| IA cambia de rol por módulo | Testigo/Escritura, Maestro/Aprender, Espejo/Self, Tracker/Objetivos |

> Cuando una decisión cambia, ACTUALIZAR esta tabla (no agregar fila).
> Historial: `git log -p CLAUDE.md`

---

## Convenciones

### Naming
- Archivos: `kebab-case`
- Componentes: `PascalCase`
- Funciones: `camelCase`
- DB tables/columns: `snake_case`

### Patterns
- Server Components por default, Client Components solo cuando necesario
- API routes para endpoints de IA (streaming)
- Supabase RLS para seguridad a nivel de fila
- Drizzle para queries type-safe

---

## System Evolution

Después de cada sesión, reflexionar:
- ¿Cometí un error que podría prevenirse con una regla?
- ¿Hay un patrón que repetí 3+ veces? → Crear en .claude/reference/patterns/
- ¿Tomé una decisión arquitectónica? → Actualizar tabla de Decisiones

---

## Reglas Específicas del Proyecto

### SIEMPRE
- Leer INITIAL (`.agents/initial/evolve-app.md`) antes de planear features
- Ensamblar self.md context de forma token-efficient
- IA NUNCA interrumpe durante escritura
- Rituales conversacionales, guiados por datos reales
- Objetivos anclados a declaraciones de identidad

### NUNCA
- Crear más de 4 espacios de navegación
- Reflexión o Rituales como espacio separado
- Pedir al usuario categorizar antes de escribir
- Confrontación durante escritura (espacio sagrado)
- Graph view como feature protagonista

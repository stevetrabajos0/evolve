# INITIAL: Evolve — App de Transformación Personal

> Capturado: 2026-02-10
> Sesión de vibecodeo: exploración de idea, investigación de competencia, definición de arquitectura
> Implementaciones: 5

---

## Contexto General

### Qué es Evolve

Una app de transformación personal. No de productividad. No de aprendizaje. De **transformación**.

Opera sobre una premisa: **aprender sin actuar es entretenimiento, actuar sin aprender es repetición.** La transformación real ocurre cuando el aprendizaje y la acción se alimentan mutuamente en un ciclo continuo.

El usuario aprende principios esenciales de múltiples disciplinas, reflexiona sobre ellos, construye una identidad a partir de lo que descubre, genera objetivos que expresan esa identidad, actúa, y la experiencia de actuar le exige aprender más. Ese ciclo — **aprender, ser, hacer, reflexionar** — es la app.

En el centro vive el **self.md**: un documento vivo que captura quién es el usuario, qué ha aprendido, qué está construyendo, y en quién se está convirtiendo. La IA lo lee en cada interacción. No empieza de cero. Te conoce.

### Para quién es

Personas que no quieren solo consumir información — quieren **integrarla**. Personas que intuyen que el conocimiento debería cambiar cómo actúan. No buscan hacks de productividad. Buscan claridad sobre quién son y el coraje para actuar desde ahí.

### Qué la hace diferente de la competencia

Se investigaron: Reflection.app (AI journaling + coaching), Life Note (journal con mentores históricos), Mindsera (frameworks mentales).

| Concepto Evolve | ¿Existe en competencia? |
|---|---|
| self.md como centro de gravedad (documento vivo de identidad) | No. Las apps tienen perfiles, no documentos vivos |
| Identidad como votos (evidencia diaria, no etiquetas) | No. Rastrean hábitos, no declaraciones de identidad |
| Ciclo learn→be→do→reflect como sistema integrado | No. Son módulos separados (journaling OR habits OR learning) |
| Principios multidisciplinarios como legos conectables | Life Note se acerca con mentores, pero no conecta entre disciplinas |
| Dos tipos de objetivos (linear vs exponencial) | No. Goal tracking genérico |
| IA que confronta con evidencia, no solo asiste | Reflection se acerca, pero sin self.md para confrontar |

### Filosofía del self.md (inspirado en OpenClaw SOUL.md)

OpenClaw usa SOUL.md para definir la identidad de un agente IA — el agente "se lee a sí mismo" al despertar. Evolve invierte esto: **el self.md es el SOUL.md del usuario**. La IA despierta leyendo quién es la persona.

Diferencia clave: en OpenClaw, tú programas el alma del agente. En Evolve, **tú programas tu propia alma** — y la IA es el espejo que te muestra si el código y la ejecución coinciden.

El self.md es **writable** — pero no por formularios. Se escribe viviendo: aprender un principio actualiza la sección de principios, completar un objetivo mueve cosas al historial, una reflexión puede cambiar una declaración de identidad.

---

## Decisiones Globales

| Decisión | Aplica a | Por qué |
|----------|----------|---------|
| **Tech Stack: Next.js 15 (App Router) + Supabase + Drizzle + Claude API + Tailwind/shadcn + Tiptap o Novel + Vercel** | Todo | Next.js: SSR, API routes, streaming. Supabase: auth+DB+realtime todo-en-uno. Drizzle: type-safe, ligero. Claude API: mejor razonamiento. Tiptap/Novel: rich text extensible para journaling. Vercel: zero config deploy |
| **Web first, mobile después** | Todo | Más rápido de construir e iterar. PWA para experiencia mobile-like. App nativa solo si hay tracción |
| **4 espacios: Self, Escribir, Aprender, Objetivos** | #1-#5 | Navegación limpia sin ambigüedad. El usuario nunca se pregunta "¿dónde voy?". Menos es más |
| **Rituales = eventos temporales, NO navegación** | #2, #5 | Un ritual toca identidad, objetivos, fugas — no necesita su propia sección. La app lo inicia en el momento correcto |
| **Reflexión integrada dentro de Aprender y Escribir** | #3, #4 | La reflexión no es un destino, es algo que ocurre naturalmente después de aprender o escribir |
| **Identidad vive en Self (home)** | #2 | Es parte del retrato, no un módulo aparte |
| **Escritura sin selector de tipo previo** | #3 | Pensar primero, categorizar después. El tipo se sugiere al terminar (o nunca). No forzar al usuario a clasificar antes de pensar |
| **self.md como retrato, NO como grafo** | #2 | Graph view puede ser procrastinación visual. El protagonista es el retrato textual de quién eres. Graph view secundario si se incluye |
| **Rutinas (predecibles) vs Insights (sorpresa) — separados conceptualmente** | #2, #5 | Diferente peso emocional, diferente origen, diferente expectativa. Tratarlos igual los aplana |
| **Ritual nocturno ultra-ligero por default** | #2 | ¿Votaste? sí/no + nota opcional 1 línea. 30 segundos. Profundidad solo opt-in o cuando la IA tiene algo que señalar |
| **Modo libre de aprendizaje con aleatoriedad real** | #4 | Sin ruido creativo el banco converge en echo chamber. Un % de principios de disciplinas sin relación obvia. Ahí nacen las conexiones más poderosas |
| **Rituales conversacionales, NO formularios** | #5 | Checkboxes matan el alma de la app. La IA guía la revisión como conversación con datos reales del self.md |
| **Principios: IA genera + base curada después** | #4 | Arrancar con IA generando contextualmente. Curar base de principios atemporales con el tiempo para garantizar calidad |
| **Free = journal con identidad. Pro = inteligencia** | Todo | Free: escritura ilimitada + self.md + votos + 1 objetivo. Pro: IA que conecta, detecta, confronta, principios, rituales con IA, pattern detection |
| **No comunidad al inicio** | - | Experiencia individual sólida primero. Comunidad es capa futura |
| **No monetización ahora** | - | Enfocarse en valor primero. Estructura de cobro se define después |

---

## Referencias Compartidas

### Documentos de la Idea (en repo)

| Archivo | Descripción | Usado en |
|---------|-------------|----------|
| `.claude/reference/Idea/vision.md` | Visión completa de Evolve: qué es, para quién, por qué existe, filosofía, conceptos clave | Todos |
| `.claude/reference/Idea/features.md` | Features detalladas: self.md, aprendizaje, reflexión, banco de principios, identidad, objetivos, rituales, escritura, IA | Todos |
| `.claude/reference/Idea/self.md` | Especificación profunda del self.md: estructura, secciones, cómo crece, ejemplos de contenido | #2, #4 |

### Investigación de Competencia y Referencia

| Recurso | Descripción | Usado en |
|---------|-------------|----------|
| `.claude/reference/openclaw-en-profundidad.md` | Análisis profundo de OpenClaw: arquitectura, memoria, skills, agentes, SOUL.md | #2 (self.md), #4 (AI engine) |
| `.claude/reference/Skills/skills-en-profundidad.md` | Skills en Claude Code: progressive disclosure, anatomía, ciclo de vida | Referencia arquitectónica |
| `.claude/reference/SecondBrain.md` | Claude Code como Second Brain: Obsidian + Skills + progressive disclosure | Referencia conceptual |

### Links de Investigación Web

| Recurso | Info Clave | Usado en |
|---------|------------|----------|
| [OpenClaw Identity Architecture](https://www.mmntm.net/articles/openclaw-identity-architecture) | SOUL.md separado en soul (comportamiento interno) + identity (presentación externa). Evolution: el soul file es diseñado para auto-modificación. Carga al system prompt en bootstrap (~20k chars) | #2 (self.md assembly) |
| [OpenClaw Programmable Soul](https://www.barnacle.ai/blog/2026-02-02-openclaw-and-the-programmable-soul) | Identidad como código mutable. "Each session I wake without memory. I am only who I have written myself to be." La identidad emerge de auto-definición consciente, no de memoria persistente | #2 (filosofía del self.md) |
| [OpenClaw Memory Architecture](https://docs.openclaw.ai/concepts/memory) | Dos capas: daily logs (YYYY-MM-DD.md) + MEMORY.md long-term. Búsqueda híbrida vector (70%) + BM25 (30%). Memory flush automático antes de compactar contexto | #3 (journal), #5 (pattern detection) |
| [OpenClaw Cron Jobs](https://docs.openclaw.ai/automation/cron-jobs) | Scheduler built-in para agente proactivo. "Cron turns it from something that works with you into something that works for you." Wake modes, sessions aisladas, persistencia | #2 (rutinas), #5 (insights proactivos) |
| [Reflection.app AI Features](https://www.reflection.app/ai) | Búsqueda semántica sobre entries. Post-entry insights con "Patterns" y "Action Items". Coming soon: coaching conversacional, weekly/monthly reviews | #3 (post-entry), #5 (rituales) |
| [Life Note AI Journaling](https://www.mylifenote.ai/) | 1000+ mentores de 20+ disciplinas. Memory Orbs (momentos clave). Journal patterns → arte visual. Voice journaling | #4 (multidisciplinario) |
| [AI Journaling Pattern Detection](https://blog.mylifenote.ai/ai-journaling-read-patterns-coach-habits-keep-human/) | 4 capas: capture, understanding, pattern recognition, coaching. Micro-experiments, if-then nudges, actionable reframes. "AI identifies patterns, but you interpret their meaning." Write freehand BEFORE AI reflection | #3 (escritura), #5 (patterns) |

---

## #1: Fundación + Infraestructura (P0)

**Prioridad:** Crítica — Implementar primero
**Dependencias:** Ninguna

### Contexto

Todo lo demás depende de esto. Setup del proyecto, base de datos, autenticación, y el shell de navegación con los 4 espacios.

### Decisiones Específicas

| Decisión | Alternativas Consideradas | Por qué |
|----------|--------------------------|---------|
| Next.js 15 App Router | Pages Router, Remix, SvelteKit | App Router es el futuro de Next.js. Server components, streaming, API routes. Ecosistema más grande |
| Supabase (PostgreSQL) | Firebase, PlanetScale, Neon | Auth + DB + realtime en uno. Row Level Security. Open source. Generous free tier |
| Drizzle ORM | Prisma, raw SQL, Kysely | Type-safe, ligero, mejor DX que Prisma para edge. SQL-like syntax |
| Tailwind + shadcn/ui | MUI, Chakra, Mantine | Customizable sin overhead. shadcn son componentes copiados, no dependencia. Buen look por default |
| Tiptap o Novel (editor) | ProseMirror raw, Slate, Draft.js | Tiptap: extensible, headless, buen ecosistema. Novel: wrapper de Tiptap con UI bonita out-of-box. Decidir durante implementación |
| Vercel (deploy) | Railway, Fly.io, self-hosted | Zero config para Next.js. Edge functions. Analytics built-in |

### Modelo de Datos Completo

```
users
├── id (uuid, PK)
├── email
├── name
├── created_at
├── nuclear_declaration (text) — la declaración nuclear de identidad
└── current_context (jsonb) — estado actual: racha, estado reportado, etc.

identity_declarations
├── id (uuid, PK)
├── user_id (FK → users)
├── type (enum: nuclear, character, behavior)
├── text (text) — "Soy disciplinado"
├── minimum_vote (text) — "cumplir mi rutina mañana/noche"
├── is_active (boolean)
├── created_at
├── retired_at (nullable) — cuando evoluciona
└── retirement_reason (text, nullable) — por qué cambió

votes
├── id (uuid, PK)
├── user_id (FK → users)
├── declaration_id (FK → identity_declarations)
├── date (date)
├── voted (boolean)
└── note (text, nullable) — nota opcional de 1 línea

goals
├── id (uuid, PK)
├── user_id (FK → users)
├── type (enum: linear, exponential)
├── declaration_id (FK → identity_declarations) — anclado a identidad
├── is_active (boolean)
├── position (int) — 0 = activo, >0 = cola de espera
├── created_at
├── completed_at (nullable)
├── abandoned_at (nullable)
├── completion_learning (text, nullable) — qué aprendiste al completar
├── abandonment_reason (text, nullable)
│
│ -- Linear fields:
├── destination (text) — "Correr 10km sin parar"
├── target_date (date, nullable)
├── main_lever (text) — palanca principal
├── current_metric (text, nullable) — "5km"
├── target_metric (text, nullable) — "10km"
│
│ -- Exponential fields:
├── field (text) — "Productos de IA para PyMEs"
├── seed_description (text) — "Landing page o producto mínimo"
├── volume_target (text) — "2 semillas/semana"
├── commitment_period (text) — "6 meses"
├── commitment_start (date, nullable)
├── signal_to_observe (text) — "Signups, preguntas, pagos"
└── seeds_launched (int, default 0)

principles
├── id (uuid, PK)
├── user_id (FK → users)
├── title (text) — "Los sistemas cerrados tienden al desorden"
├── discipline (text) — "Física (termodinámica)"
├── content (text) — explicación del principio
├── reflection (text, nullable) — reflexión del usuario
├── learned_at (timestamp)
└── mode (enum: free, directed) — cómo se descubrió

journal_entries
├── id (uuid, PK)
├── user_id (FK → users)
├── content (text) — el texto libre
├── type (enum: reflection, idea, vent, essay, question, null) — sugerido por IA o usuario, nullable
├── ai_insights (jsonb, nullable) — patterns, conexiones sugeridas, preguntas
├── is_anchor (boolean, default false) — momento ancla destacado
├── created_at
└── updated_at

connections
├── id (uuid, PK)
├── user_id (FK → users)
├── source_type (enum: principle, goal, declaration, entry)
├── source_id (uuid)
├── target_type (enum: principle, goal, declaration, entry)
├── target_id (uuid)
├── synthesis (text, nullable) — qué significa esta conexión
└── created_at

leaks
├── id (uuid, PK)
├── user_id (FK → users)
├── description (text) — "Trasnochar viendo contenido"
├── friction (text) — "Alarma a las 22:00 + teléfono fuera"
├── effectiveness (text, nullable) — "Parcialmente — fallo 2 de 7 días"
├── is_active (boolean)
└── created_at

rituals
├── id (uuid, PK)
├── user_id (FK → users)
├── type (enum: daily_morning, daily_night, weekly, monthly)
├── date (date)
├── completed (boolean)
├── conversation (jsonb, nullable) — transcript del ritual conversacional
└── insights (jsonb, nullable) — insights generados por IA durante el ritual
```

### Módulos Afectados

| Módulo | Cambio |
|--------|--------|
| `/` (root) | Proyecto Next.js 15 desde cero |
| `src/db/` | Schema Drizzle, migraciones, conexión Supabase |
| `src/app/` | Layout con navegación 4 espacios |
| `src/lib/supabase/` | Cliente Supabase, auth helpers |
| `src/components/ui/` | shadcn/ui components base |

### Qué incluye

- Crear proyecto Next.js 15 con App Router
- Configurar Supabase (proyecto, auth, DB)
- Definir schema completo con Drizzle + migrations
- Auth flow (signup/login/logout)
- Layout con navegación de 4 espacios (Self, Escribir, Aprender, Objetivos)
- Protected routes
- Despliegue inicial en Vercel

### Qué NO incluye

- Contenido de los espacios (eso es #2-#5)
- Integración con Claude API (eso es #2)
- Editor de texto (eso es #3)

### 👉 `/plan "fundacion-infraestructura"`

---

## #2: Self + Identidad + Motor IA Básico (P0)

**Prioridad:** Crítica — El corazón de Evolve
**Dependencias:** #1

### Contexto

Self es la home de la app. Cuando el usuario abre Evolve, ve su retrato vivo: declaración nuclear, votos del día, objetivos activos, contexto actual. Aquí también vive el sistema de identidad (declaraciones + votos diarios) y la primera integración con Claude API (el motor que ensambla el self.md como contexto).

### El self.md como contexto dinámico

En la app, el self.md no es un archivo literal — es un **contexto ensamblado en cada interacción con la IA**. Antes de cada conversación, el backend:

1. Toma las declaraciones de identidad activas con rachas de votos
2. Los objetivos activos con métricas actuales
3. Los últimos N principios aprendidos + conexiones
4. Las últimas entradas del journal (relevantes)
5. Las fugas activas
6. El contexto actual (rachas, patrones detectados, estado reportado)
7. Lo ensambla en un prompt estructurado → se envía como system context a Claude

El ensamblaje debe ser **token-efficient** — no enviar todo, priorizar lo reciente/activo. Esto se optimiza con testing pero la estructura debe diseñarse desde el inicio.

### Decisiones Específicas

| Decisión | Por qué |
|----------|---------|
| Self como home/default route | Es lo primero que ves. Tu espejo |
| Declaraciones editables directamente en Self | Sin formularios complejos. Click para editar, enter para guardar |
| Votos como interacción mínima: tap sí/no por declaración | Ultra-ligero. El voto más pequeño vale más que cero |
| Rutina matutina: notificación → muestra declaraciones → votación rápida | 30 segundos. No conversacional |
| Rutina nocturna: ¿votaste? + nota 1 línea. Profundidad opt-in | Default rápido. Solo conversacional si el usuario quiere o la IA tiene algo |
| El retrato del self.md se renderiza como UI, no como texto plano | Es una página hermosa, no un markdown viewer |

### La IA en Self

- Rol: **Narrador + Espejo con evidencia**
- Puede resumir evolución: "Hace 3 meses decías X, ahora dices Y"
- Confronta con datos durante rituales: "Llevas 8 días sin votar por X"
- Celebra: "30 días votando. Eso es evidencia real"
- System prompt para Self: "Eres el espejo del usuario. Aquí está su self.md: [contexto]. Tu rol es reflejar con honestidad, confrontar con evidencia, celebrar con autenticidad. Nunca juzgar. Nunca sermonear."

### Vista del Self (home)

- Declaración nuclear arriba (prominente)
- Votos del día: lista de declaraciones con toggle votaste/no votaste
- Objetivos activos: progreso visual sutil (barra para lineal, contador de semillas para exponencial)
- Últimos principios aprendidos con conexiones
- Contexto actual: estado, racha, último ritual
- Insight de la IA (si hay algo que señalar)
- Fugas activas (colapsable)
- Historial (colapsable)

### Módulos Afectados

| Módulo | Cambio |
|--------|--------|
| `src/app/(main)/page.tsx` | Self como home page |
| `src/app/api/ai/` | Endpoint de IA: self.md assembly + Claude API |
| `src/lib/ai/` | Lógica de ensamblaje del self.md context |
| `src/lib/ai/prompts/` | System prompts por módulo/rol |
| `src/components/self/` | Componentes del retrato: identity, votes, goals preview, context |

### 👉 `/plan "self-identidad-ia"`

---

## #3: Escritura + Journal (P0)

**Prioridad:** Crítica — La interacción diaria principal
**Dependencias:** #1, #2 (necesita motor IA para post-entry insights)

### Contexto

Escribir es el espacio sagrado. El usuario abre, escribe libremente, sin fricción. Sin selector de tipo previo. La IA es silenciosa durante la escritura. Solo después de terminar, si el usuario quiere, la IA ofrece insights.

Con el tiempo (200+ entries en 6 meses), el usuario necesita poder navegar su propio pensamiento: feed cronológico, búsqueda, filtro por conexiones, entradas destacadas.

### Decisiones Específicas

| Decisión | Por qué |
|----------|---------|
| Editor rich text (Tiptap o Novel) limpio y minimal | La escritura debe sentirse como un journal hermoso. Sin distracciones |
| Sin selector de tipo previo | Pensar primero, organizar después. No forzar categorización antes de pensar |
| IA silenciosa durante escritura | Espacio sagrado. La IA no interrumpe |
| "¿Reflexionar con IA?" aparece al terminar (sutil) | Opt-in. No forzado. A veces solo necesitas escribir |
| Tipo sugerido por IA post-entry (opcional) | "Esto se lee como un desahogo. ¿Lo dejo así?" El usuario puede aceptar, cambiar, o ignorar |
| Feed cronológico como vista default | Lo más reciente arriba. Familiar, simple |
| Búsqueda semántica (futuro, embeddings) | MVP: búsqueda por texto. Post-MVP: búsqueda por significado |
| Filtro por conexiones | "Muéstrame todo lo conectado a mi objetivo exponencial" |
| Entradas destacadas (momentos ancla) | El usuario o la IA marcan entries como hitos del journey |

### La IA en Escritura

- Rol: **Testigo silencioso → Insights post-entry**
- NUNCA interrumpe durante la escritura
- Después de terminar, si el usuario acepta "Reflexionar con IA":
  - Patrón detectado: "Has mencionado dispersión 3 veces este mes"
  - Conexión sugerida: "Esto conecta con tu principio de entropía"
  - Pregunta: "Mencionas miedo al resultado. ¿Quieres explorar eso?"
  - Tipo sugerido: "Esto se lee como una idea. ¿Lo marco así?"
- System prompt: "El usuario acaba de escribir una entrada en su journal. Aquí está su self.md: [contexto]. La entrada es: [texto]. Tu rol es ofrecer 2-3 insights breves: un patrón si lo detectas, una conexión posible, y una pregunta. Sé conciso. No sermonees. Si no tienes nada valioso que agregar, dilo."

### Navegación temporal (200+ entries)

- **Feed cronológico** (default): entries más recientes arriba
- **Búsqueda**: por texto (MVP), semántica (post-MVP con embeddings)
- **Filtros**: por tipo (si se asignó), por conexiones (a principio, objetivo, declaración), por fecha
- **Momentos ancla**: entries destacadas visibles separadamente
- **Insights de IA sobre el corpus**: cuando hay suficientes entries, la IA puede señalar tendencias (esto es parte de #5 pattern detection)

### Módulos Afectados

| Módulo | Cambio |
|--------|--------|
| `src/app/(main)/escribir/` | Página de escritura con editor |
| `src/app/(main)/escribir/[id]/` | Vista de entry individual |
| `src/components/editor/` | Editor Tiptap/Novel configurado |
| `src/components/journal/` | Feed, filtros, búsqueda, entry card |
| `src/app/api/ai/post-entry/` | Endpoint para insights post-entry |

### 👉 `/plan "escritura-journal"`

---

## #4: Aprendizaje + Principios + Conexiones (P1)

**Prioridad:** Importante — El ciclo de aprender→reflexionar
**Dependencias:** #2 (motor IA), #3 (escritura para reflexiones que alimentan journal)

### Contexto

Aprender es donde el usuario descubre principios de múltiples disciplinas y los integra a su vida. Tiene dos modos (mismo espacio, un toggle): libre (genuina sorpresa, aleatoriedad real) y dirigido (filtrado por objetivo o declaración de identidad). La reflexión está integrada en el flujo de aprender, no es un espacio separado.

Los principios se guardan en un banco personal. Cada principio puede conectarse a otros principios, a objetivos, o a declaraciones de identidad. Las conexiones entre principios de diferentes disciplinas son el output más valioso — ahí nace el pensamiento original.

### Decisiones Específicas

| Decisión | Por qué |
|----------|---------|
| Modo libre vs dirigido es un toggle/pregunta, no dos pantallas | "¿Explorar algo nuevo o pensar sobre algo que construyes?" Misma UI, diferente lente |
| Modo libre tiene % de aleatoriedad real | Sin ruido creativo, el banco converge en echo chamber. Principios de disciplinas sin relación obvia. Ahí nacen conexiones inesperadas |
| Modo dirigido filtra por self.md | La IA presenta principios de múltiples disciplinas relevantes al objetivo/declaración seleccionada |
| Reflexión integrada en el flujo de aprender | Después de cada principio: preguntas guiadas adaptadas al contexto del self.md. No es un paso separado |
| Principios generados por IA (MVP) | Arrancar con Claude generando. Base curada de principios atemporales como mejora futura |
| Banco de principios con vista de conexiones | Ver principios sueltos vs conectados. Filtrar por disciplina, por conexión a objetivo/identidad |
| Conexiones como entidades de primera clase | connection table con source/target polimórficos + synthesis. No son tags, son relaciones con significado |

### La IA en Aprendizaje

- Rol: **Maestro socrático + Provocador de conexiones**
- Presenta principios con contexto: no genérico, sino conectado a la vida del usuario
- Guía reflexión con preguntas adaptadas:
  - "¿Qué significa esto en tus palabras?"
  - "¿Dónde ves esto ocurriendo en tu vida ahora?"
  - "¿Con qué otra idea puedes conectar esto?"
  - "¿Esto confirma quién dices ser, o lo desafía?"
- Las preguntas se adaptan según el principio, el self.md, y el modo
- Sugiere conexiones: "Esto me recuerda al principio X que aprendiste. ¿Ves la conexión?"
- System prompt: "Eres un maestro socrático. Aquí está el self.md del usuario: [contexto]. Presenta un principio de [disciplina] y guía la reflexión. No des respuestas — haz preguntas. Conecta el principio con la vida real del usuario."

### Flujo de Aprender

1. Usuario entra en Aprender
2. Toggle: "Explorar algo nuevo" (libre) / "Pensar sobre algo que construyo" (dirigido → selecciona objetivo o declaración)
3. La IA presenta un principio: título, disciplina, explicación concisa
4. El usuario puede: explorar más, reflexionar (preguntas guiadas), guardar al banco, conectar a algo, o pasar al siguiente
5. Si reflexiona, la reflexión se guarda con el principio Y puede alimentar el journal
6. Si conecta, se crea la conexión con síntesis opcional

### Sistema de Conexiones

Las conexiones son el "sistema de legos". Cualquier entidad puede conectarse con cualquier otra:

- **Principio ↔ Principio**: "La entropía y la diversificación son la misma idea en diferente campo"
- **Principio ↔ Objetivo**: "Este principio aplica a mi negocio de IA"
- **Principio ↔ Declaración**: "Esto informa quién estoy siendo"
- **Journal entry → cualquier cosa**: opcional, el usuario decide
- Cada conexión puede tener una **síntesis**: lo que significa en palabras del usuario

La IA sugiere conexiones, pero el usuario decide. Las mejores conexiones las hace el humano.

### Módulos Afectados

| Módulo | Cambio |
|--------|--------|
| `src/app/(main)/aprender/` | Página de aprendizaje con toggle libre/dirigido |
| `src/components/learn/` | Principle card, reflection flow, mode toggle |
| `src/components/principles/` | Banco de principios, vista de conexiones |
| `src/components/connections/` | UI de conexión: selector de target, síntesis |
| `src/app/api/ai/principle/` | Endpoint para generar principios |
| `src/app/api/ai/reflection/` | Endpoint para reflexión guiada |

### 👉 `/plan "aprendizaje-principios-conexiones"`

---

## #5: Objetivos + Rituales + Insights (P1)

**Prioridad:** Importante — El sistema de acción y revisión
**Dependencias:** #2 (identidad + IA), #4 (conexiones a principios)

### Contexto

Dos tipos de objetivos porque no todos los objetivos funcionan igual. Los rituales son eventos conversacionales que la app inicia en el momento correcto. Los insights son detecciones proactivas de patrones que la IA señala cuando tiene algo valioso.

### Decisiones Específicas

| Decisión | Por qué |
|----------|---------|
| Máximo 1 lineal + 1 exponencial activos | Foco, no limitación. Los demás van a cola de espera |
| Cada objetivo anclado a una declaración de identidad | No persigues metas huérfanas |
| Objetivos lineales: destino + fecha + palancas + métricas | Más esfuerzo = más progreso |
| Objetivos exponenciales: campo + semillas + volumen + señales | El resultado no depende solo de ti. Siembras y observas |
| Rituales semanales/mensuales son conversacionales con IA | La IA guía la revisión con datos reales: "Votaste 5/7 por X pero 2/7 por Y. ¿Qué pasó con Y?" |
| Rutinas (predecibles) separadas de Insights (sorpresa) | Rutinas: recordatorios configurables. Insights: detecciones de patrones impredecibles |
| Confrontación con reglas claras | Evidencia no opinión. Preguntar no afirmar. Celebrar también. NUNCA durante escritura |

### La IA en Objetivos + Rituales

- **En Objetivos** — Rol: **Tracker + Coach**
  - Muestra progreso con datos
  - Señala patrones: "Tus semillas de esta semana..."
  - Para exponenciales: "¿Alguna semilla mostró tracción?"
  - Para lineales: "Tu métrica subió de X a Y en 2 semanas"

- **En Rituales** — Rol: **Facilitador conversacional**
  - Ritual semanal: revisa votos, palancas/semillas, qué funcionó, señales, fugas, ajustes
  - Ritual mensual: ritmo, declaraciones, tracción de semillas, energía, cola de espera
  - System prompt: "Guía una revisión [semanal/mensual]. Aquí está el self.md y los datos del período: [datos]. Haz preguntas específicas basadas en datos reales. Confronta con evidencia si hay divergencia. Celebra progreso genuino."

- **Insights proactivos** — Rol: **Detector de patrones**
  - Analiza journal entries periódicamente
  - Detecta: temas recurrentes, emociones repetidas, ideas sin desarrollar, divergencia identidad↔votos
  - Se presenta como notificación: "He notado algo. ¿Quieres explorar?"
  - No intrusivo. El usuario puede ignorar

### Objetivos Lineales (ejecución)

- Destino claro con fecha
- Palancas: las 2-3 acciones que más mueven la aguja
- Fugas: lo que te sabotea, con fricción diseñada
- Métricas de resultado y de proceso
- Ejemplo: "Correr 10km sin parar para 2026-05-15. Palanca: correr 3x/semana. Actual: 5km. Meta: 10km."

### Objetivos Exponenciales (iteración)

- Campo de juego, no destino fijo
- Semillas: unidades mínimas de intento
- Volumen y compromiso temporal
- Observar señales, no medir progreso lineal
- Persistir vs pivotar basado en evidencia
- Ejemplo: "Productos de IA para PyMEs. Semilla: landing page. Volumen: 2/semana. Compromiso: 6 meses. Señal: signups, preguntas, pagos."

### Rituales como Eventos

| Ritual | Frecuencia | Duración | Tipo | Qué toca |
|--------|-----------|----------|------|----------|
| Mañana | Diario | 30 seg | Rutina (notificación) | Declaraciones: ¿por cuáles votas hoy? |
| Noche | Diario | 30 seg - 5 min | Rutina (ultra-light, depth opt-in) | ¿Votaste? Nota opcional. Profundizar si quieres |
| Semanal | ~Domingo | ~30 min | Conversacional con IA | Votos, palancas/semillas, qué funcionó, señales, fugas |
| Mensual | ~Fin de mes | ~30 min | Conversacional con IA | Ritmo, declaraciones, tracción, energía, cola de espera |

### Módulos Afectados

| Módulo | Cambio |
|--------|--------|
| `src/app/(main)/objetivos/` | Página de objetivos: activos + cola de espera |
| `src/components/goals/` | Goal cards (linear vs exponential), progress UI, leaks |
| `src/app/api/ai/ritual/` | Endpoint para rituales conversacionales |
| `src/app/api/ai/insights/` | Endpoint para pattern detection |
| `src/lib/ai/patterns/` | Lógica de detección de patrones sobre journal entries |
| `src/components/rituals/` | UI de ritual conversacional (chat-like con datos) |

### 👉 `/plan "objetivos-rituales-insights"`

---

## Orden de Implementación

| # | Implementación | Prioridad | Estado | Comando |
|---|----------------|-----------|--------|---------|
| 1 | Fundación + Infraestructura | P0 | ✅ 2026-02-10 | `.agents/archived/plans/fundacion-infraestructura.md` |
| 2 | Self + Identidad + Motor IA básico | P0 | ✅ 2026-02-10 | `.agents/archived/plans/self-identidad-ia.md` |
| 3 | Escritura + Journal | P0 | ✅ 2026-02-10 | `.agents/archived/plans/escritura-journal.md` |
| 4 | Aprendizaje + Principios + Conexiones | P1 | ✅ 2026-02-10 | `.agents/archived/plans/aprendizaje-principios-conexiones.md` |
| 5 | Objetivos + Rituales + Insights | P1 | ✅ 2026-02-11 | `.agents/archived/plans/objetivos-rituales-insights.md` |

**Estados:**
- ⏳ Pendiente — Sin iniciar
- 🔄 En progreso — Plan activo
- ✅ YYYY-MM-DD — Completado

> Cuando todas estén ✅, este INITIAL se archiva automáticamente.

---

## Notas del Vibecodeo

### Inspiraciones clave de OpenClaw
- **SOUL.md invertido**: en OpenClaw el agente lee su alma. En Evolve el usuario define la suya y la IA la refleja
- **Self-modification transparente**: cuando la IA sugiere cambio al self.md, mostrarlo explícitamente
- **Memoria en dos capas**: daily logs + long-term memory (mapea a journal entries + self.md)
- **Memory flush**: antes de cerrar sesión, la IA sugiere actualizaciones al self.md
- **Cron/proactividad**: la app trabaja para ti, no solo contigo
- **Sesiones aisladas**: rituales weekly/monthly con contexto específico del período

### Insights de la investigación de competencia
- Reflection.app: bien en pattern detection y post-entry insights. Pero solo journaling, sin identidad ni ciclo
- Life Note: interesante el concepto de mentores por disciplina y Memory Orbs (momentos ancla). Pero consume sabiduría sin integrarla
- Nadie tiene: self.md como centro, identidad como votos, ciclo integrado, dos tipos de objetivos, conexiones interdisciplinarias, IA que confronta con evidencia

### Decisiones que se descartaron
- 7 espacios de navegación → reducidos a 4
- Reflexión como espacio separado → integrada en Aprender y Escribir
- Rituales como sección en navegación → eventos temporales
- Selector de tipo de escritura previo → escribe libre, tipifica después
- Graph view como protagonista → secundario, retrato textual primero
- Ritual nocturno conversacional por default → ultra-light, depth opt-in
- IA optimizando siempre por relevancia en modo libre → aleatoriedad real necesaria
- Comunidad al inicio → individual primero

### Concepto único para marketing
"En OpenClaw, tú programas el alma del agente. En Evolve, programas tu propia alma — y la IA es el espejo que te muestra si el código y la ejecución coinciden."

### El onboarding (para cuando se implemente)
- Día 1: 3 preguntas. Declaración nuclear, primer objetivo, primera fuga. El self.md nace con semillas
- Semana 1-2: escritura + la IA sugiere conexiones suaves
- Semana 3-4: primer principio sugerido, primera reflexión guiada, primer voto mínimo
- Mes 1: primer ritual semanal. self.md tiene contenido en mayoría de secciones
- Mes 3+: conexiones cruzadas, confrontación con evidencia, detección de patrones

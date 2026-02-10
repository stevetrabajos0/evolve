# OpenClaw: Guia Completa

> Investigacion profunda de OpenClaw — asistente personal de IA open-source.
> Basado en documentacion oficial, GitHub, y fuentes tecnicas. Febrero 2026.

---

## Tabla de Contenidos

1. [Que es OpenClaw](#1-que-es-openclaw)
2. [Arquitectura General](#2-arquitectura-general)
3. [Gateway: El Corazon del Sistema](#3-gateway-el-corazon-del-sistema)
4. [Lane Queue: Ejecucion Serial](#4-lane-queue-ejecucion-serial)
5. [Sistema de Canales](#5-sistema-de-canales)
6. [Sistema de Agentes](#6-sistema-de-agentes)
7. [Sistema de Memoria](#7-sistema-de-memoria)
8. [Sistema de Skills](#8-sistema-de-skills)
9. [Semantic Snapshots (Browser)](#9-semantic-snapshots-browser)
10. [Tools del Sistema](#10-tools-del-sistema)
11. [Configuracion](#11-configuracion)
12. [Stack Tecnologico](#12-stack-tecnologico)
13. [Seguridad](#13-seguridad)

---

## 1. Que es OpenClaw

OpenClaw es un **asistente personal de IA open-source** que corre localmente en tu maquina (Mac, Windows, Linux). Funciona como un gateway que conecta plataformas de mensajeria con agentes de IA.

- **Creador**: Peter Steinberger (@steipete)
- **Antes conocido como**: Clawdbot, Moltbot
- **Licencia**: MIT
- **GitHub**: github.com/openclaw/openclaw (~68k stars)
- **Personalidad**: "Molty", un lobster espacial

**Propuesta de valor**: un proceso local que actua como puente entre tus apps de mensajeria y un agente de IA con acceso completo a tu sistema — archivos, terminal, browser, cron jobs, y mas.

---

## 2. Arquitectura General

```
┌─────────────────────────────────────────────────┐
│                    CANALES                        │
│  WhatsApp · Telegram · Discord · Slack · Signal  │
│  iMessage · Teams · Matrix · Google Chat · Web   │
└──────────────────────┬──────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────┐
│              GATEWAY (puerto 18789)              │
│                                                  │
│  Channel Adapters → Lane Queue → Session Router  │
│                                                  │
│  ┌────────────┐  ┌────────────┐  ┌───────────┐ │
│  │ Sessions   │  │ Routing    │  │ Skills    │ │
│  │ Management │  │ Rules      │  │ Loader    │ │
│  └────────────┘  └────────────┘  └───────────┘ │
└──────────────────────┬──────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────┐
│              AGENTES (Pi Agent Core)             │
│                                                  │
│  Tools: exec, read, write, edit, browser,        │
│         canvas, nodes, cron, sessions, memory    │
│                                                  │
│  ┌────────────┐  ┌────────────┐  ┌───────────┐ │
│  │ Workspace  │  │ Memory     │  │ Sandbox   │ │
│  │ (archivos) │  │ (Markdown) │  │ (Docker)  │ │
│  └────────────┘  └────────────┘  └───────────┘ │
└─────────────────────────────────────────────────┘
```

**Flujo**: usuario envia mensaje en cualquier canal → Channel Adapter normaliza el mensaje → Lane Queue lo encola → Session Router determina a que agente va → Pi Agent procesa con tools disponibles → respuesta regresa por el mismo canal.

---

## 3. Gateway: El Corazon del Sistema

El Gateway es un **unico proceso long-running** que gestiona todo:

- Conexiones a todos los canales de mensajeria
- WebSocket control plane (puerto 18789 por defecto)
- Routing de mensajes a sesiones/agentes
- Gestion de estado de sesiones
- Carga y gestion de skills

### Modos de Acceso

| Modo | Descripcion |
|------|-------------|
| Local | `http://127.0.0.1:18789/` (default, loopback) |
| Tailscale Serve | HTTPS dentro de tu tailnet (identidad por headers) |
| Tailscale Funnel | HTTPS publico (requiere autenticacion por password) |
| SSH Tunnel | Acceso remoto via SSH port forwarding |

### Sin Configuracion

Por defecto: activa el agente Pi embebido en modo RPC, gestiona sesiones individuales por sender, no requiere setup adicional mas alla de la instalacion.

---

## 4. Lane Queue: Ejecucion Serial

Innovacion arquitectonica clave. Un sistema de colas FIFO por "lanes" que **serializa ejecucion por defecto** para prevenir race conditions.

### Estructura de Lanes

```
session:abc123 ──→ [msg1] [msg2] [msg3]   (serial, 1 a la vez)
session:def456 ──→ [msg1]                  (serial, 1 a la vez)
         │
         ▼
    global:main ──→ concurrency cap: 4
    global:cron ──→ (no bloquea replies)
    global:subagent → concurrency cap: 8
```

- **Session lanes**: `session:<key>` — estrictamente serial (1 run a la vez por sesion)
- **Global lanes**: sesiones diferentes pueden correr en paralelo (cap configurable)
- **Lanes especializadas**: `cron` y `subagent` no bloquean replies entrantes

### Prevencion de Race Conditions

- Locking a nivel de sesion (1 run por sesion)
- Serializacion de recursos compartidos (archivos, logs, stdin)
- Proteccion contra rate limits upstream
- Boundaries atomicos de tools

### Modos de Cola

| Modo | Comportamiento |
|------|---------------|
| `collect` (default) | Coalesce mensajes en un solo followup turn |
| `steer` | Inyecta inmediatamente en el run activo |
| `followup` | Encola despues del run actual |
| `steer-backlog` | Steer ahora + preserva para followup |
| `interrupt` (legacy) | Aborta run activo, procesa el mas nuevo |

### Configuracion

| Opcion | Default | Proposito |
|--------|---------|-----------|
| `debounceMs` | 1000 | Espera antes de followup turns |
| `cap` | 20 | Max mensajes encolados por sesion |
| `drop` | `summarize` | Politica de overflow (`old`, `new`, `summarize`) |

---

## 5. Sistema de Canales

### Canales Soportados (13+)

| Canal | Libreria | Notas |
|-------|----------|-------|
| WhatsApp | Baileys | Multi-account via `accountId` |
| Telegram | grammY | Multi-account |
| Discord | discord.js | Soporte de guilds |
| Slack | Bolt | Soporte de teams |
| Signal | signal-cli | — |
| iMessage | BlueBubbles (recomendado) | Requiere Mac |
| Google Chat | Chat API | — |
| Teams | Extension | — |
| Matrix | Extension | — |
| WebChat | Built-in | UI en el browser |

### Politicas de DM

- **Pairing (default)**: senders desconocidos reciben codigo de aprobacion
- **Open**: requiere `dmPolicy: "open"` + allowlist con `"*"`
- **Allowlist**: `allowFrom` restringe a contactos especificos

### Grupos

- Gating por mencion (`activation: mention`)
- Siempre activo (`activation: always`)
- Chunking por canal para limites de tamano de mensaje
- Reply tags para threading de contexto

---

## 6. Sistema de Agentes

### Componentes de un Agente

Cada agente tiene 4 componentes aislados:

```
~/.openclaw/workspace-<agentId>/     # Workspace (archivos, SOUL.md, AGENTS.md)
~/.openclaw/agents/<agentId>/agent/  # State dir (auth, config)
~/.openclaw/agents/<agentId>/sessions/ # Session store
<workspace>/skills/                   # Skills per-agent
```

Backed por **Pi Agent Core** (`@mariozechner/pi-agent-core`), model-agnostic (Claude, GPT, modelos locales).

### Multi-Agent Routing

Routing deterministico por prioridad:

1. **Peer match** (ID exacto de DM/grupo/canal)
2. **guildId** (Discord)
3. **teamId** (Slack)
4. **accountId** del canal
5. **Channel-level** (`accountId: "*"`)
6. **Fallback** al agente default

```json5
// Ejemplo: WhatsApp personal → home, WhatsApp negocio → work
bindings: [
  { agentId: "home", match: { channel: "whatsapp", accountId: "personal" } },
  { agentId: "work", match: { channel: "whatsapp", accountId: "biz" } }
]
```

### Control de Tools por Agente

```json5
agents: {
  list: [{
    id: "family",
    tools: {
      allow: ["exec", "read", "sessions_list"],
      deny: ["write", "edit", "browser", "cron"]
    },
    sandbox: { mode: "all", scope: "agent" }
  }]
}
```

`tools.allow/deny` son tools, no skills. Operan independiente del sandbox.

### Comunicacion entre Agentes

Deshabilitada por defecto. Requiere habilitacion explicita + allowlist:

```json5
tools: {
  agentToAgent: {
    enabled: false,
    allow: ["home", "work"]
  }
}
```

Tools disponibles: `sessions_list`, `sessions_history`, `sessions_send`.

---

## 7. Sistema de Memoria

### Filosofia

**Archivos Markdown son la fuente de verdad** — no bases de datos vectoriales opacas. Si quieres que algo persista, debe escribirse a disco.

### Dos Capas de Memoria

| Capa | Path | Carga |
|------|------|-------|
| **Daily logs** | `memory/YYYY-MM-DD.md` | Hoy + ayer al inicio de sesion |
| **Long-term** | `MEMORY.md` | Solo en sesiones privadas (nunca en grupos) |

### Busqueda Hibrida: Vector + BM25

```
Query del agente
      │
      ├──→ Vector Search (70% peso)
      │    Embeddings semanticos (~400 tokens/chunk, 80 overlap)
      │    "Mac Studio gateway host" ≈ "the machine running the gateway"
      │
      └──→ BM25 Keyword Search (30% peso)
           SQLite FTS5 full-text search
           Excelente para: error codes, function names, IDs
      │
      ▼
  Fusion: vectorWeight × vectorScore + textWeight × textScore
      │
      ▼
  Resultados rankeados (snippets ~700 chars, path, score)
```

### Providers de Embeddings (auto-seleccion)

1. `local` (si `modelPath` existe) — default: `embeddinggemma-300M-GGUF` (~0.6 GB)
2. `openai` (si hay key)
3. `gemini` (si hay key)
4. `voyage` (si hay key)

### Memory Flush Automatico

Antes de compactar contexto, OpenClaw dispara un **turno silencioso** que recuerda al modelo escribir memorias durables. El usuario no ve nada (`NO_REPLY`). Se activa cuando tokens cruzan el threshold configurado.

### Tools de Memoria

- `memory_search`: busqueda semantica en chunks de Markdown
- `memory_get`: lectura de archivo de memoria especifico

La memoria es **agent-initiated** (via tool calls), no se inyecta automaticamente al system prompt.

### QMD Backend (experimental)

Sidecar local que combina BM25 + vectors + reranking. Reemplaza el indexer SQLite built-in.

### Storage

- SQLite per-agent: `~/.openclaw/memory/<agentId>.sqlite`
- File watcher con debounce 1.5s para reindexar cambios
- Auto-reindex si cambian provider/modelo/parametros de chunking

---

## 8. Sistema de Skills

### Compatibilidad con AgentSkills

OpenClaw sigue el estandar abierto AgentSkills para layout e intent. Cada skill es un directorio con `SKILL.md` + frontmatter YAML.

### Ubicaciones y Precedencia

| Prioridad | Ubicacion | Descripcion |
|-----------|-----------|-------------|
| 1 (mas alta) | `<workspace>/skills/` | Per-agent workspace |
| 2 | `~/.openclaw/skills/` | Compartidas entre agentes |
| 3 (mas baja) | Bundled (npm/app) | Incluidas en la instalacion |

Directorios extra via `skills.load.extraDirs` (precedencia mas baja).

### SKILL.md Format

```yaml
---
name: skill-identifier
description: Brief purpose explanation
metadata: {"openclaw": {"requires": {"bins": ["binary"], "env": ["ENV_VAR"]}, "primaryEnv": "API_KEY"}}
user-invocable: true
disable-model-invocation: false
command-dispatch: tool           # Bypass model, dispatch directo
command-tool: tool-name          # Tool a invocar
command-arg-mode: raw            # Args sin procesar
---

Instrucciones para el agente...
Usar {baseDir} para referenciar la carpeta de la skill.
```

### Gating (filtros de carga)

Skills se filtran al cargar basado en metadata:

| Campo | Proposito |
|-------|-----------|
| `requires.bins` | Binarios que deben existir en PATH |
| `requires.anyBins` | Al menos uno debe existir |
| `requires.env` | Variables de entorno requeridas |
| `requires.config` | Paths de config que deben ser truthy |
| `os` | Plataformas elegibles (`darwin`, `linux`, `win32`) |
| `always: true` | Incluir sin importar otros gates |

### Instaladores

Skills pueden declarar instaladores para sus dependencias:

```yaml
metadata: {"openclaw": {"install": [{"id": "brew", "kind": "brew", "formula": "tool-name", "bins": ["tool"], "label": "Install via Homebrew"}]}}
```

Soporta: Homebrew, npm/pnpm/yarn/bun, Go install, download directo (tar.gz, zip).

### Impacto en Tokens

Skills inyectan una lista XML compacta al system prompt:
- **Base**: 195 caracteres (cuando hay >= 1 skill)
- **Per skill**: 97 chars + longitud de name + description + location
- Estimacion: ~24 tokens por skill + campos

### Lifecycle

1. Gateway lee metadata de skills
2. Aplica `env`/`apiKey` del config a `process.env`
3. Construye system prompt con skills elegibles
4. Restaura environment despues del run

Skills snapshot se captura al inicio de sesion. Cambios toman efecto en sesiones nuevas (o via hot-reload si watcher esta activo).

### ClawHub (Registry)

Marketplace publico en clawhub.com:
- `clawhub install <skill-slug>`
- `clawhub update --all`
- `clawhub sync --all`

---

## 9. Semantic Snapshots (Browser)

En lugar de enviar screenshots al modelo (caros, token-hungry), OpenClaw genera **semantic snapshots** — representacion textual del accessibility tree de la pagina.

| Approach | Tamano tipico | Tokens |
|----------|---------------|--------|
| Screenshot | ~5 MB | Miles |
| Semantic Snapshot | ~50 KB | Cientos |

Esto reduce costos drasticamente y mejora precision al parsear la estructura semantica real de la pagina en vez de interpretar pixeles.

El browser control usa una instancia dedicada de Chrome/Chromium via Chrome DevTools Protocol.

---

## 10. Tools del Sistema

### Tools Core (Pi Agent)

| Tool | Proposito |
|------|-----------|
| `exec` (bash) | Ejecucion de comandos shell |
| `read` | Lectura de archivos |
| `write` | Escritura de archivos |
| `edit` | Edicion de archivos |
| `process` | Gestion de procesos |

### Tools OpenClaw

| Tool | Proposito |
|------|-----------|
| `browser` | Navegacion web, formularios, extraccion de datos |
| `canvas` | Workspace visual interactivo (A2UI) |
| `nodes` | Ejecucion en dispositivos remotos (macOS/iOS/Android) |
| `cron` | Jobs programados (`~/.openclaw/cron/jobs.json`) |
| `sessions_list` | Listar sesiones activas |
| `sessions_history` | Obtener transcripts de sesiones |
| `sessions_send` | Enviar mensaje a otra sesion |
| `sessions_spawn` | Crear nueva sesion |
| `message` | Enviar mensajes a canales |
| `memory_search` | Busqueda semantica en memoria |
| `memory_get` | Lectura de archivo de memoria |
| `gateway` | Control del gateway |

### Sandbox Defaults

| Allow | Deny |
|-------|------|
| bash, process, read, write, edit | browser, canvas, nodes, cron |
| sessions_list, sessions_history | discord, gateway |
| sessions_send, sessions_spawn | — |

---

## 11. Configuracion

### Archivo Principal

`~/.openclaw/openclaw.json` (JSON5)

### Ejemplo Minimo

```json5
{
  agent: { model: "anthropic/claude-opus-4-6" }
}
```

### Estructura del Filesystem

```
~/.openclaw/
├── openclaw.json              # Config principal
├── workspace/                  # Workspace default (single-agent)
│   ├── MEMORY.md              # Memoria long-term
│   ├── SOUL.md                # Personalidad
│   ├── AGENTS.md              # Capacidades
│   ├── memory/                # Daily logs
│   │   └── YYYY-MM-DD.md
│   └── skills/                # Skills del workspace
├── skills/                     # Skills compartidas (managed)
├── agents/
│   └── <agentId>/
│       ├── agent/             # State dir (auth, config)
│       ├── sessions/          # Session store
│       └── qmd/               # QMD backend (si habilitado)
├── memory/
│   └── <agentId>.sqlite       # Indice de memoria
├── cron/
│   └── jobs.json              # Cron jobs
└── tools/                      # Binarios instalados por skills
```

### Instalacion

```bash
# Recomendado
npm install -g openclaw@latest
openclaw onboard --install-daemon

# Desde source
git clone https://github.com/openclaw/openclaw.git
cd openclaw && pnpm install && pnpm build
pnpm openclaw onboard --install-daemon
```

Requiere Node.js >= 22.

---

## 12. Stack Tecnologico

| Componente | Tecnologia |
|------------|------------|
| Runtime | Node.js >= 22, TypeScript, tsx |
| Package manager | pnpm (workspace monorepo) |
| Agent core | Pi Agent Core (RPC) |
| Browser | Chrome DevTools Protocol |
| Voice | ElevenLabs |
| macOS app | SwiftUI |
| iOS app | Swift |
| Android app | Kotlin |
| Desktop wrapper | Electron |
| Sandbox | Docker |
| Networking | Tailscale, WebSocket |
| Testing | vitest |
| Linting | oxlint, oxfmt, shellcheck |
| Bundling | tsdown |
| Memory DB | SQLite (+ optional sqlite-vec) |
| Memory search | Vector embeddings + BM25 (FTS5) |

---

## 13. Seguridad

### Defaults Seguros

- DM pairing requerido (sender desconocido recibe codigo)
- Gateway bound a loopback por defecto
- Sandbox Docker disponible para sesiones non-main
- Per-agent tool allow/deny lists

### Consideraciones

- Skills de terceros = **codigo no confiable** — revisar antes de habilitar
- `skills.entries.*.env` y `apiKey` inyectan secretos al `process.env` del host (no al sandbox)
- `openclaw doctor` audita configuraciones riesgosas
- Prompt injection: Anthropic models recomendados por resistencia

### Canales de Release

| Canal | Descripcion |
|-------|-------------|
| `stable` | Tagged releases (vYYYY.M.D) |
| `beta` | Prereleases (vYYYY.M.D-beta.N) |
| `dev` | Head of main |

Cambiar: `openclaw update --channel stable|beta|dev`

---

## Fuentes

- [OpenClaw - Sitio oficial](https://openclaw.ai/)
- [Documentacion oficial](https://docs.openclaw.ai/)
- [GitHub: openclaw/openclaw](https://github.com/openclaw/openclaw)
- [Docs: Skills](https://docs.openclaw.ai/tools/skills)
- [Docs: Memory](https://docs.openclaw.ai/concepts/memory)
- [Docs: Command Queue](https://docs.openclaw.ai/concepts/queue)
- [Docs: Multi-Agent](https://docs.openclaw.ai/concepts/multi-agent)
- [ClawHub (registry)](https://clawhub.com)
- [Agent Skills Standard](https://agentskills.io/specification)
- [OpenClaw Architecture Guide (Vertu)](https://vertu.com/ai-tools/openclaw-clawdbot-architecture-engineering-reliable-and-controllable-ai-agents/)
- [Architecture for Beginners (CyberStrategy)](https://cyberstrategyinstitute.com/openclaw-architecture-for-beginners-jan-2026/)

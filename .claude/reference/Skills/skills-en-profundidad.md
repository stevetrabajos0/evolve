# Skills en Claude Code: Guia Completa

> Documento de referencia basado en investigacion de la documentacion oficial de Anthropic,
> el estandar abierto Agent Skills, y multiples fuentes tecnicas. Febrero 2026.

---

## Tabla de Contenidos

1. [Commands vs Skills](#1-commands-vs-skills)
2. [Que son las Skills](#2-que-son-las-skills)
3. [Anatomia y Ubicaciones](#3-anatomia-y-ubicaciones)
4. [Frontmatter: Referencia Completa](#4-frontmatter-referencia-completa)
5. [Ciclo de Vida Interno](#5-ciclo-de-vida-interno)
6. [Variables y Argumentos](#6-variables-y-argumentos)
7. [Inyeccion Dinamica de Contexto](#7-inyeccion-dinamica-de-contexto)
8. [Skills + Subagents (context: fork)](#8-skills--subagents-context-fork)
9. [Skills + Hooks](#9-skills--hooks)
10. [Skills + Plugins](#10-skills--plugins)
11. [Estandar Abierto Agent Skills](#11-estandar-abierto-agent-skills)
12. [Arquitectura Completa](#12-arquitectura-completa)
13. [Guia de Decision Rapida](#13-guia-de-decision-rapida)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Commands vs Skills

Los custom slash commands (`.claude/commands/`) fueron **absorbidos por el sistema de skills**. Internamente son lo mismo. Al invocar `/comando`, Claude Code muestra "loaded skills" porque el comando ES un skill.

| Aspecto | Commands (legacy) | Skills (actual) |
|---------|-------------------|-----------------|
| Ubicacion | `.claude/commands/nombre.md` | `.claude/skills/nombre/SKILL.md` |
| Estructura | Un solo archivo `.md` | Carpeta con `SKILL.md` + archivos de soporte |
| Archivos extra | No | Si: scripts, references, assets, examples |
| Frontmatter | Basico | Completo (ver [Seccion 4](#4-frontmatter-referencia-completa)) |
| Auto-activacion por Claude | Limitada | Completa |

- Commands legacy **siguen funcionando** indefinidamente
- Si comparten nombre, **el skill tiene precedencia**
- Ambos soportan `$ARGUMENTS` (ver [Seccion 6](#6-variables-y-argumentos))
- Para nuevos comandos, Anthropic recomienda usar skills

---

## 2. Que son las Skills

Las skills son **paquetes de instrucciones inyectables** que modifican el contexto de Claude. No son codigo ejecutable — son **prompt templates especializados** que preparan a Claude para una tarea.

### Dos Tipos de Contenido

**Referencia**: conocimiento que Claude aplica al trabajo actual (convenciones, patterns). Se ejecuta inline.

```yaml
---
name: api-conventions
description: API design patterns for this codebase
---
When writing API endpoints:
- Use RESTful naming conventions
- Return consistent error formats
```

**Tarea**: instrucciones paso a paso para una accion especifica. Tipicamente se invocan manualmente con `/skill-name`.

```yaml
---
name: deploy
description: Deploy the application to production
disable-model-invocation: true
---
Deploy the application:
1. Run the test suite
2. Build the application
3. Push to the deployment target
```

---

## 3. Anatomia y Ubicaciones

### Estructura de Archivos

```
mi-skill/
├── SKILL.md           # Requerido: instrucciones + frontmatter
├── references/        # Opcional: documentacion tecnica detallada
├── scripts/           # Opcional: scripts ejecutables (Python, Bash, JS)
├── assets/            # Opcional: templates, imagenes, schemas
└── examples/          # Opcional: ejemplos de output esperado
```

Referenciar archivos de soporte desde SKILL.md para que Claude sepa que contienen y cuando cargarlos. Mantener SKILL.md **bajo 500 lineas** y mover material detallado a archivos separados.

### Donde Viven y Orden de Prioridad

| Prioridad | Ubicacion | Path | Aplica a |
|-----------|-----------|------|----------|
| 1 (mas alta) | Enterprise | Managed settings | Toda la organizacion |
| 2 | Personal | `~/.claude/skills/<nombre>/SKILL.md` | Todos tus proyectos |
| 3 | Proyecto | `.claude/skills/<nombre>/SKILL.md` | Solo este proyecto |
| 3 | Legacy | `.claude/commands/<nombre>.md` | Solo este proyecto |
| 4 (mas baja) | Plugin | `<plugin>/skills/<nombre>/SKILL.md` | Donde el plugin esta habilitado |

Cuando comparten nombre, gana la prioridad mas alta. Plugins usan namespace `plugin:skill` (no conflictan).

Claude Code tambien descubre skills en **subdirectorios anidados** (monorepos) y en directorios agregados via `--add-dir`.

---

## 4. Frontmatter: Referencia Completa

Todos los campos son opcionales. Solo `description` es recomendado.

| Campo | Default | Descripcion |
|-------|---------|-------------|
| `name` | Nombre del directorio | Solo minusculas, numeros y guiones (max 64 chars) |
| `description` | Primer parrafo del body | Que hace y cuando usarla. Claude usa esto para auto-activar |
| `argument-hint` | — | Pista en autocompletado. Ej: `[issue-number]` |
| `disable-model-invocation` | `false` | `true` = solo tu puedes invocar. La description **no se carga** al contexto |
| `user-invocable` | `true` | `false` = no aparece en menu `/`. Solo Claude puede invocar. **Nota**: solo controla visibilidad en menu, no bloquea invocacion via tool Skill |
| `allowed-tools` | — | Tools pre-aprobados sin pedir permiso mientras la skill esta activa |
| `model` | — | Override de modelo mientras la skill esta activa |
| `context` | — | `fork` = ejecutar en subagent aislado (ver [Seccion 8](#8-skills--subagents-context-fork)) |
| `agent` | `general-purpose` | Tipo de subagent cuando `context: fork` (ver [Seccion 8](#8-skills--subagents-context-fork)) |
| `hooks` | — | Hooks scoped al ciclo de vida de esta skill (ver [Seccion 9](#9-skills--hooks)) |

### Matriz de Invocacion

| Configuracion | Tu invocas | Claude invoca | Description en contexto |
|---------------|-----------|---------------|------------------------|
| (default) | Si | Si | Siempre visible |
| `disable-model-invocation: true` | Si | **No** | **No** en contexto |
| `user-invocable: false` | **No** | Si | Siempre visible |

Casos de uso:
- **Default**: referencia (convenciones, patterns)
- **`disable-model-invocation: true`**: workflows con side effects (`/deploy`, `/commit`)
- **`user-invocable: false`**: conocimiento de fondo (`legacy-system-context`)

### Restriccion de Tools

```yaml
allowed-tools: Read, Grep, Glob
```

Crea un modo donde Claude solo puede usar esos tools sin pedir permiso. El resto requiere aprobacion normal. Tambien se puede controlar via permisos globales:

```
# En deny rules de /permissions:
Skill                    # Bloquear TODAS las skills
Skill(deploy *)          # Bloquear una especifica (prefix match)
Skill(commit)            # Bloquear una especifica (exact match)
```

---

## 5. Ciclo de Vida Interno

### Fase 1: Descubrimiento (al iniciar sesion)

Claude Code escanea todas las ubicaciones listadas en [Seccion 3](#donde-viven-y-orden-de-prioridad).

### Fase 2: Carga de Descripciones (~100 tokens por skill)

Solo las **descripciones** se cargan al inicio, dentro de la descripcion del tool `Skill`:

```xml
<available_skills>
  <skill>
    <name>commit</name>
    <description>Create atomic commit with appropriate tag</description>
    <location>project</location>
  </skill>
</available_skills>
```

**Budget**: 2% del context window (~16,000 chars). Verificar con `/context`.
Override: env var `SLASH_COMMAND_TOOL_CHAR_BUDGET`.

### Fase 3: Activacion (manual o automatica)

Al activarse, Claude Code inyecta **dos mensajes** a la API:

1. **Mensaje visible** (`isMeta: false`):
   `<command-message>The "commit" skill is loading</command-message>`
   — **Esto es lo que se ve como "loaded skills"**

2. **Mensaje oculto** (`isMeta: true`):
   Contenido completo del SKILL.md (sin frontmatter YAML)

Ademas modifica el **contexto de ejecucion** (contextModifier):
- Pre-aprueba tools de `allowed-tools`
- Cambia modelo si hay `model`
- Activa hooks si hay `hooks`

### Fase 4: Ejecucion

Claude procesa las instrucciones inyectadas y actua.

### Resumen: Progressive Disclosure (3 niveles)

```
Nivel 1: METADATA (~100 tokens) → al inicio, TODAS las skills
Nivel 2: INSTRUCCIONES (body) → solo al activar la skill
Nivel 3: RECURSOS (scripts/, references/) → solo cuando se requieren
```

---

## 6. Variables y Argumentos

| Variable | Descripcion | Ejemplo |
|----------|-------------|---------|
| `$ARGUMENTS` | Todos los argumentos | `/fix 123` → `123` |
| `$ARGUMENTS[0]` o `$0` | Primer argumento | `/migrate Foo React Vue` → `Foo` |
| `$ARGUMENTS[1]` o `$1` | Segundo argumento | → `React` |
| `$ARGUMENTS[N]` o `$N` | N-esimo argumento | → `Vue` |
| `${CLAUDE_SESSION_ID}` | ID de sesion actual | Para logs, archivos por sesion |

Si `$ARGUMENTS` **no aparece** en el contenido, se anade automaticamente al final como `ARGUMENTS: <valor>`.

```yaml
---
name: migrate-component
description: Migrate a component from one framework to another
argument-hint: [component] [from] [to]
---
Migrate the $0 component from $1 to $2.
Preserve all existing behavior and tests.
```

Invocacion: `/migrate-component SearchBar React Vue`

---

## 7. Inyeccion Dinamica de Contexto

La sintaxis `!`command`` ejecuta comandos shell **antes** de que el contenido llegue a Claude. El output reemplaza el placeholder:

```yaml
---
name: pr-summary
description: Summarize PR changes
context: fork
agent: Explore
allowed-tools: Bash(gh *)
---
## Contexto del PR
- Diff: !`gh pr diff`
- Comentarios: !`gh pr view --comments`
- Archivos cambiados: !`gh pr diff --name-only`

## Tu tarea
Resume este pull request...
```

Cada `!`command`` se ejecuta inmediatamente como preprocesamiento (no es algo que Claude ejecuta). Claude recibe el prompt ya renderizado con datos reales.

Soporta todo el poder del shell: pipes, condicionales, procesamiento de texto. Util para filtrar datos antes de que lleguen al context window.

---

## 8. Skills + Subagents (context: fork)

### Skill → Subagent

Cuando agregas `context: fork`, la skill crea un subagent aislado **sin acceso al historial** de conversacion:

```yaml
---
name: deep-research
description: Research a topic thoroughly
context: fork
agent: Explore
---
Research $ARGUMENTS thoroughly:
1. Find relevant files using Glob and Grep
2. Read and analyze the code
3. Summarize findings with specific file references
```

Flujo: contexto aislado → subagent recibe SKILL.md como prompt → agent type determina tools/modelo → resultados regresan como resumen.

**Solo tiene sentido para skills con instrucciones explicitas.** Si tu skill solo contiene guidelines sin tarea, el subagent no tiene prompt accionable.

### Agents Disponibles

| Agent | Modelo | Tools | Uso |
|-------|--------|-------|-----|
| `Explore` | Haiku | Read-only | Busqueda y analisis |
| `Plan` | Hereda | Read-only | Investigacion para planning |
| `general-purpose` | Hereda | Todos | Tareas complejas multi-paso |
| Custom (`.claude/agents/`) | Configurable | Configurable | Especializados |

### Subagent → Skills (relacion inversa)

Un subagent puede **precargar** skills completas en su contexto:

```yaml
# .claude/agents/api-developer.md
---
name: api-developer
description: Implement API endpoints following team conventions
skills:
  - api-conventions
  - error-handling-patterns
---
Implement API endpoints. Follow the conventions from preloaded skills.
```

El contenido **completo** de cada skill se inyecta al inicio. Los subagents **no heredan** skills de la conversacion padre.

| Approach | System prompt | Task |
|----------|---------------|------|
| Skill con `context: fork` | Del tipo de agent | Contenido de SKILL.md |
| Subagent con `skills` field | Body del subagent | Mensaje de delegacion de Claude |

---

## 9. Skills + Hooks

Las skills pueden definir hooks que **solo corren mientras la skill esta activa** y se limpian al terminar:

```yaml
---
name: secure-operations
description: Perform operations with security checks
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "./scripts/security-check.sh"
  PostToolUse:
    - matcher: "Edit|Write"
      hooks:
        - type: command
          command: "./scripts/run-linter.sh"
---
```

| Evento | Matcher | Cuando se dispara |
|--------|---------|-------------------|
| `PreToolUse` | Nombre del tool | Antes de usar un tool |
| `PostToolUse` | Nombre del tool | Despues de usar un tool |
| `PostToolUseFailure` | Nombre del tool | Despues de que falle un tool |
| `Stop` | (ninguno) | Al terminar (se convierte a `SubagentStop`) |

Campo especial: `once: true` (solo en skills) — el hook se ejecuta una vez y se elimina.

---

## 10. Skills + Plugins

Las skills se distribuyen mediante plugins:

```
mi-plugin/
├── .claude-plugin/
│   └── config.json
├── skills/
│   ├── skill-1/SKILL.md
│   └── skill-2/SKILL.md
├── agents/
├── hooks/hooks.json
└── README.md
```

```bash
/plugin marketplace add anthropics/skills
/plugin install document-skills@anthropic-agent-skills
```

Plugins usan namespace `plugin-name:skill-name` para evitar conflictos.

Skills oficiales de Anthropic (`github.com/anthropics/skills`): `docx`, `pdf`, `pptx`, `xlsx`, mas skills de ejemplo.

---

## 11. Estandar Abierto Agent Skills

Las skills siguen el estandar abierto [Agent Skills](https://agentskills.io/specification) que funciona en Claude Code, VS Code Copilot, Cursor, ChatGPT y GitHub.

### Campos del Estandar vs Extensiones de Claude Code

| Campo | Estandar | Claude Code Extension |
|-------|----------|----------------------|
| `name` (requerido) | Si | — |
| `description` (requerido) | Si | — |
| `license` | Si | — |
| `compatibility` | Si | — |
| `metadata` | Si | — |
| `allowed-tools` | Si (experimental) | — |
| `disable-model-invocation` | — | Si |
| `user-invocable` | — | Si |
| `context` | — | Si |
| `agent` | — | Si |
| `model` | — | Si |
| `hooks` | — | Si |
| `argument-hint` | — | Si |

Validacion: `skills-ref validate ./mi-skill`

---

## 12. Arquitectura Completa

### Stack de Extensibilidad

```
Skills ────────── Activacion automatica por contexto (o manual)
Plugins ───────── Paquetes distribuibles (skills + hooks + agents)
Hooks ─────────── Automatizacion event-driven
Subagents ─────── Trabajo aislado en paralelo
CLAUDE.md ─────── Memoria persistente del proyecto
MCP Servers ───── Conexiones a sistemas externos
```

### Flujo Interno de una Skill

```
Inicio sesion
  │
  ▼
Descubrimiento ── escanea ~/.claude/skills/ + .claude/skills/ + commands/ + plugins
  │
  ▼
Carga metadata ── descriptions en <available_skills> (budget: 2% context)
  │
  ▼
Activacion ─────── manual (/nombre) o automatica (Claude decide)
  │
  ▼
Inyeccion ──────── msg visible + msg oculto (body) + contextModifier
  │
  ├── inline: Claude actua en la conversacion actual
  │
  └── context: fork: subagent aislado → resumen regresa al main
```

---

## 13. Guia de Decision Rapida

**Skill vs Command legacy?**
→ Necesitas archivos de soporte, hooks, context:fork, o auto-activacion? **Skill**. Si no, commands funcionan bien.

**disable-model-invocation vs user-invocable?**
→ Solo tu invocas? `disable-model-invocation: true`. Solo Claude invoca? `user-invocable: false`. Ambos? Default.

**context: fork vs inline?**
→ Tarea self-contained o produce mucho output? `fork`. Necesita interaccion con conversacion? Inline.

**Cuando crear una skill?**
→ Tarea frecuente, workflow no obvio, conocimiento de dominio, o convenciones automaticas.

---

## 14. Troubleshooting

| Problema | Solucion |
|----------|----------|
| Skill no se activa | Verificar description tiene keywords naturales. Probar `/skill-name` directamente |
| Skill se activa demasiado | Hacer description mas especifica o agregar `disable-model-invocation: true` |
| Claude no ve todas las skills | Budget excedido. Verificar con `/context`. Override: env var `SLASH_COMMAND_TOOL_CHAR_BUDGET` |
| "loaded skills" al cargar commands | Normal. Commands legacy son skills internamente |
| Quiero extended thinking | Incluir "ultrathink" en cualquier parte del contenido de la skill |

---

## Fuentes

- [Documentacion oficial: Skills](https://code.claude.com/docs/en/skills)
- [Documentacion oficial: Sub-agents](https://code.claude.com/docs/en/sub-agents)
- [Documentacion oficial: Hooks](https://code.claude.com/docs/en/hooks)
- [Agent Skills Specification](https://agentskills.io/specification)
- [Anthropic Skills Repository](https://github.com/anthropics/skills)
- [Inside Claude Code Skills (Mikhail Shilkov)](https://mikhail.io/2025/10/claude-code-skills/)
- [Claude Agent Skills Deep Dive](https://leehanchung.github.io/blogs/2025/10/26/claude-skills-deep-dive/)
- [Claude Code Full Stack Architecture](https://alexop.dev/posts/understanding-claude-code-full-stack/)
- [Skills vs Slash Commands (egghead.io)](https://egghead.io/claude-skills-compared-to-slash-commands~lhdor)
- [GitHub Issue #14851](https://github.com/anthropics/claude-code/issues/14851)

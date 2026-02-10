---
description: Crear INITIAL.md capturando sesión de vibecodeo
argument-hint: [nombre del tema (opcional)]
---

# Create Initial - Crear INITIAL.md (v5.4)

## Tema: $ARGUMENTS

## Propósito

Capturar todo el contexto, decisiones y referencias de una sesión de vibecodeo/exploración,
identificando múltiples implementaciones y separando backlog del scope activo.

## Cuándo Usar

✅ Usar /create-initial cuando:
- Sesión de vibecodeo extensa (1hr+)
- Tomaste decisiones importantes en la conversación
- Tienes referencias visuales (imágenes, mockups)
- Tienes links de documentación/referencia
- El contexto se está llenando y quieres preservar antes de /plan
- **Se discutieron múltiples features/implementaciones**

❌ NO usar /create-initial cuando:
- Vibecodeo corto que cabe en misma sesión con /plan
- Ya tienes claro qué hacer (ir directo a /plan)
- Es un cambio pequeño (usar /do)

---

## Process

### ⚠️ PASO 0: GUARDAR IMÁGENES RELEVANTES (CRÍTICO)

**ANTES de hacer cualquier otra cosa**, analizar la conversación y copiar las imágenes que sean RELEVANTES para la implementación futura.

Las imágenes en rutas temporales (`/var/folders/`, `/tmp/`, etc.) son ELIMINADAS por el sistema operativo en cualquier momento.

#### ¿Qué imágenes GUARDAR?
- ✅ Mockups/diseños de UI
- ✅ Screenshots de referencia de otras apps
- ✅ Diagramas de arquitectura o flujos
- ✅ Ejemplos de UX que el usuario quiere replicar
- ✅ Wireframes o sketches

#### ¿Qué imágenes NO guardar?
- ❌ Screenshots de errores/bugs ya resueltos
- ❌ Capturas de logs o terminal
- ❌ Imágenes usadas solo para debugging

```bash
# 1. Crear carpeta de referencia
mkdir -p .claude/reference/[tema]/

# 2. Copiar SOLO imágenes relevantes
cp "/ruta/temporal/mockup.png" ".claude/reference/[tema]/01-descripcion.png"
```

**Nombrar las imágenes con:**
- Número secuencial (01, 02, 03...)
- Descripción corta en kebab-case
- Ejemplo: `01-voiceflow-dropdown.png`, `02-modal-layout.png`

---

### PASO 1: ANALIZAR IMPLEMENTACIONES (NUEVO v5.4)

Analizar el vibecodeo y responder:

#### 1.1 ¿Cuántas implementaciones distintas hay?

Buscar en la conversación:
- ¿Se discutieron features separadas?
- ¿Hay cosas para "ahora" vs "después"?
- ¿Hay dependencias entre ellas?

#### 1.2 Clasificar cada implementación

| Prioridad | Criterio | Va a... |
|-----------|----------|---------|
| **P0** | Crítico, hacer primero | INITIAL |
| **P1** | Importante, después de P0 | INITIAL |
| **Backlog** | Para futuro, no ahora | PRD (+ spec si es complejo) |

#### 1.3 Preguntar al usuario

```
He identificado [N] implementaciones en el vibecodeo:

| # | Nombre | Prioridad Sugerida | Razón |
|---|--------|-------------------|-------|
| 1 | [X] | P0 | [Por qué] |
| 2 | [Y] | P1 | [Por qué] |
| 3 | [Z] | Backlog | [Por qué] |

¿Ajustar prioridades o nombres?
```

**Esperar confirmación antes de continuar.**

---

### PASO 2: GUARDAR LINKS RELEVANTES

Analizar los links compartidos y guardar solo los útiles para implementación:

#### ¿Qué links GUARDAR?
- ✅ Documentación de APIs/SDKs que se usarán
- ✅ Tutoriales/guías de implementación
- ✅ Referencias de diseño o UX patterns
- ✅ GitHub repos de librerías a integrar

#### ¿Qué links NO guardar?
- ❌ Links de alternativas descartadas
- ❌ Stack Overflow de errores ya resueltos

**Para links importantes:**
- Usar WebFetch para extraer el contenido relevante
- Guardar resumen en el INITIAL (los links pueden morir)

---

### PASO 3: GENERAR DOCUMENTOS

#### 3.1 Para implementaciones P0/P1 → INITIAL

Guardar en `.agents/initial/[kebab-case-tema].md`:

```markdown
# INITIAL: [Tema General]

> Capturado: [fecha]
> Sesión de vibecodeo
> Implementaciones: [N]

---

## 🎯 Contexto General

[Resumen del problema/oportunidad]

### Decisiones Globales
| Decisión | Aplica a | Por qué |
|----------|----------|---------|
| [Dec 1] | #1, #2 | [Razón] |

---

## 🔗 Referencias Compartidas

### Imágenes
> En `.claude/reference/[tema]/`

| Archivo | Descripción | Usado en |
|---------|-------------|----------|
| `01-xxx.png` | [Qué muestra] | #1, #2 |

### Links
| Recurso | URL | Info Clave | Usado en |
|---------|-----|------------|----------|
| [Nombre] | url | [Resumen] | #1 |

---

## 📦 #1: [Nombre] (P0)

**Prioridad:** Crítica - Implementar primero
**Dependencias:** Ninguna

### Contexto
[Todo lo discutido sobre esta implementación]

### Decisiones Específicas
| Decisión | Alternativas | Por qué |
|----------|--------------|---------|
| | | |

### Módulos Afectados
| Módulo | Cambio |
|--------|--------|
| | |

### 👉 `/plan "[nombre-kebab]"`

---

## 📦 #2: [Nombre] (P1)

**Prioridad:** Importante - Después de #1
**Dependencias:** #1

### Contexto
[Todo lo discutido]

### 👉 `/plan "[nombre-kebab]"` (después de #1)

---

## 📋 Orden de Implementación

| # | Implementación | Prioridad | Estado | Comando |
|---|----------------|-----------|--------|---------|
| 1 | [Nombre] | P0 | ⏳ Pendiente | `/plan "nombre"` |
| 2 | [Nombre] | P1 | ⏳ Pendiente | `/plan "nombre"` |

**Estados:**
- ⏳ Pendiente — Sin iniciar
- 🔄 En progreso — Plan activo
- ✅ YYYY-MM-DD — Completado

> Cuando todas estén ✅, este INITIAL se elimina automáticamente.

---

## 📝 Notas del Vibecodeo

[Insights importantes]
[Cosas probadas que no funcionaron]
```

#### 3.2 Para Backlog Simple → Solo PRD

Agregar línea en PRD.md sección Backlog:
```markdown
- [ ] [Feature] — [Descripción corta de una línea]
```

#### 3.3 Para Backlog Complejo → PRD + Spec

Si el backlog tiene contexto valioso que se discutió en profundidad:

**Crear spec en `.claude/reference/[feature]-spec.md`:**

```markdown
# [Feature] - Spec

> Capturado de vibecodeo: [fecha]
> Status: Backlog

## Contexto

[Todo lo discutido sobre esta feature]

## Arquitectura Propuesta

[Lo que se diseñó durante el vibecodeo]

## Por Qué Backlog

[Razones: complejidad, dependencias, prioridad]

## Referencias

- [Links relevantes]
- [Imágenes si aplican]

## Cuando Se Implemente

Este documento sirve como input para `/plan` cuando llegue el momento.
```

**Agregar en PRD.md sección Backlog:**
```markdown
| [Feature] | `.claude/reference/[feature]-spec.md` | [Resumen] |
```

---

### PASO 4: ACTUALIZAR PRD

Editar PRD.md automáticamente:

#### En sección "Pending" o "En Progreso":
```markdown
### Pendiente
- [ ] [Implementación 1] — INITIAL: `.agents/initial/[tema].md` #1
- [ ] [Implementación 2] — INITIAL: `.agents/initial/[tema].md` #2
```

#### En sección "Backlog":
```markdown
## Backlog

| Feature | Spec | Notas |
|---------|------|-------|
| [Feature simple] | - | [Una línea] |
| [Feature compleja] | `.claude/reference/[feature]-spec.md` | [Resumen] |
```

---

### PASO 5: OUTPUT FINAL

```
✅ Vibecodeo capturado

📄 INITIAL: .agents/initial/[tema].md
   Implementaciones:
   - #1 [Nombre] (P0) → /plan "[nombre]"
   - #2 [Nombre] (P1) → /plan "[nombre]"

📁 Referencias:
   - [N] imágenes en .claude/reference/[tema]/
   - [M] links documentados

📋 PRD actualizado:
   - [X] features en Pending
   - [Y] features en Backlog [+ specs si aplica]

🔜 Siguiente (nueva sesión limpia):
   /clear
   /plan "[implementación-p0]"
```

---

## Reglas

### CRÍTICO - Imágenes
- **COPIAR imágenes INMEDIATAMENTE** al inicio
- NUNCA "pedir al usuario que mueva" - copiarlas con Bash
- VERIFICAR que se copiaron correctamente
- Rutas temporales (`/var/folders/`, `/tmp/`) son limpiadas por el OS

### CRÍTICO - Separación
- **P0/P1 → INITIAL** (implementar próximamente)
- **Backlog → PRD** (no en INITIAL)
- Backlog complejo → PRD + spec en `.claude/reference/`

### CRÍTICO - Preguntar
- SIEMPRE confirmar implementaciones y prioridades con usuario
- Si hay ambigüedad → preguntar antes de generar

### Referencias
- SIEMPRE guardar links con contexto (no solo URL)
- Para links críticos, extraer contenido con WebFetch
- Columna "Usado en" para saber qué implementación usa qué

### General
- El INITIAL es input para /plan, NO reemplaza al plan
- Nombrar archivos en kebab-case
- Incluir fecha de captura
- Actualizar PRD siempre

---
description: Crear plan de implementación para feature
argument-hint: [descripción de la feature]
---

# Plan - Crear Plan de Implementación (v5.4)

## Feature: $ARGUMENTS

## Propósito

Crear plan comprehensivo que permita implementar en una o múltiples sesiones.

**Principio:** NO escribir código. El plan debe tener todo lo necesario.

## Process

### 1. Leer Contexto Base
- PRD.md (scope actual)
- CLAUDE.md (reglas + decisiones)

### 1.5 Buscar INITIAL (v5.4 mejorado)

Buscar en `.agents/initial/` archivos que mencionen la feature.

#### Caso A: INITIAL con múltiples implementaciones

Si el INITIAL tiene estructura `## 📦 #1:`, `## 📦 #2:`, etc.:

1. Leer sección **"🎯 Contexto General"** (aplica a todas)
2. Leer sección **"🔗 Referencias Compartidas"** (imágenes, links)
3. Leer **sección específica** de la implementación que corresponde
   - Buscar `## 📦 #N: [nombre-similar-a-feature]`
   - Usar el contexto, decisiones y módulos de esa sección

```
Ejemplo: /plan "message-limiting"
→ Leer INITIAL sección "Contexto General"
→ Leer INITIAL sección "Referencias Compartidas"
→ Leer INITIAL sección "#1: Message Limiting (P0)"
→ Ignorar secciones #2, #3, etc.
```

#### Caso B: INITIAL de una sola feature

Leer completo (comportamiento anterior).

#### Caso C: No existe INITIAL

Continuar sin él (vibecodeo corto o /plan directo).

---

### 2. Verificar PRD
- ¿Feature ya está en PRD?
  - En "Pendiente" → Mover a "En Progreso" con 🔄
  - En "Backlog" → Mover a "En Progreso" con 🔄
  - No existe → Agregar a "En Progreso" con 🔄
- Guardar el nombre exacto de la feature en PRD

### 3. Analizar Feature
- ¿Qué módulos/archivos se tocarán?
- ¿Hay patterns relevantes en .claude/reference/patterns/?

### 4. Just-in-Time Code Reading
Para cada módulo afectado:
- Leer archivos clave (types, services, components principales)
- Entender estructura actual
- Identificar puntos de integración

### 5. Buscar Patterns
Si existe pattern relevante en .claude/reference/patterns/:
- Leerlo
- Seguir el patrón establecido

### 6. Diseñar Fases
- Cada fase ~2 horas máximo
- Cada fase independientemente testeable
- Ordenar por dependencias

### 7. Generar Plan

Guardar en `.agents/plans/{kebab-case-name}.md`:

```markdown
# Plan: [Feature Name]

> Generado: [fecha]
> PRD Feature: "[nombre exacto como aparece en PRD]"
> INITIAL: `.agents/initial/[nombre].md` #[N] (si aplica)

## Descripción
[Qué se va a construir y por qué]

## Módulos Afectados
- [módulo 1] - [qué se modifica]
- [módulo 2] - [qué se modifica]

## Progress Tracking

**Status:** 📋 PENDING
**Current Phase:** Phase 1
**Total Phases:** [N]

---

### Phase 1: [Name] 📋 PENDING
- [ ] Task 1.1: [descripción]
- [ ] Task 1.2: [descripción]

### Phase 2: [Name] 📋 PENDING
- [ ] Task 2.1: [descripción]

## Archivos a Modificar

| Archivo | Cambio |
|---------|--------|
| path/to/file | [qué hacer] |

## Validación

\`\`\`bash
npm run lint
npm run test
npm run build
\`\`\`

## Notas
[Consideraciones, decisiones tomadas]
[Referencias del INITIAL usadas]
```

## Output

```
✅ Plan creado: .agents/plans/[name].md

Contexto usado:
- INITIAL: .agents/initial/[nombre].md #[N] (si aplica)
- Pattern: [nombre] (si aplica)

PRD actualizado:
- Feature "[nombre]" marcada como 🔄 En Progreso

Módulos que se tocarán:
- [módulo 1]
- [módulo 2]

Fases: [X]
Tareas: [Y]

Siguiente:
/clear
/execute
```

## Reglas

- Sub-agents OK para explorar codebase
- Si hay ambigüedad → preguntar antes de generar plan
- Si feature es trivial → sugerir /do en lugar de /plan
- SIEMPRE actualizar PRD al crear plan
- Si hay INITIAL multi-implementación, leer SOLO la sección relevante
- Mencionar en el plan qué sección del INITIAL se usó

---
description: Cargar contexto mínimo del proyecto
---

# Prime - Contexto Mínimo (v5.4)

## Propósito

Cargar solo lo necesario para entender el estado del proyecto y sugerir siguiente acción.

## Process

### 1. Leer Documentos Base
- PRD.md → Extraer: versión, features completadas/en progreso/pendientes/backlog
- CLAUDE.md → Reglas + decisiones vigentes

### 2. Buscar Plan Activo
- Buscar en .agents/plans/
- Si existe: leer progreso (fases, tareas)

### 2.5 Buscar INITIALs Pendientes (v5.5 mejorado)

- Buscar en `.agents/initial/` (activos)
- Buscar en `.agents/initial/pending/` (backlog desarrollado)
- Para cada INITIAL encontrado:
  - ¿Tiene estructura multi-implementación (`## 📦 #1:`, `## 📦 #2:`)?
  - Para cada implementación en el INITIAL:
    1. ¿Estado en tabla es ✅? → Completado
    2. ¿Existe plan correspondiente en `.agents/plans/`? → En progreso
    3. ¿Feature aparece como ✅ en PRD? → **Completado (auto-actualizar INITIAL)**
    4. Ninguno → Pendiente de planear

### 2.6 Auto-sincronizar INITIAL con PRD (NUEVO v5.5)

Si una implementación del INITIAL aparece como ✅ en PRD pero el INITIAL no está marcado:
1. Actualizar automáticamente el INITIAL (marcar ✅ con fecha de hoy)
2. Si TODAS las implementaciones del INITIAL están ✅ → Mover a `.agents/archived/initials/`
3. Reportar la sincronización al usuario

### 3. Analizar Estado

Determinar situación:

| Estado | Condición |
|--------|-----------|
| CONTINUAR | Hay plan activo con fases pendientes |
| PLANEAR | Hay INITIAL con implementaciones sin plan |
| NUEVO | No hay plan ni INITIAL, hay features pendientes en PRD |
| BACKLOG | No hay plan, no hay pendientes, hay backlog |
| COMPLETO | Todo completado |

### 4. Output Prescriptivo

#### Si hay plan activo:
```
## Estado del Proyecto: [Nombre] v[X.X]

### 🔄 Feature en Progreso
**[Nombre de feature]**
Plan: .agents/plans/[nombre].md

Progreso: Phase [X]/[Y]
- Phase 1: ✅
- Phase 2: ✅
- Phase 3: 🔄 (actual)
  - [x] Task 3.1
  - [x] Task 3.2
  - [ ] Task 3.3 ← SIGUIENTE
- Phase 4: 📋

**👉 Siguiente acción:** /execute
```

#### Si hay INITIALs con implementaciones pendientes:
```
## Estado del Proyecto: [Nombre] v[X.X]

### 📝 INITIALs Activos

**`.agents/initial/[nombre].md`**
| # | Implementación | Prioridad | Estado |
|---|----------------|-----------|--------|
| 1 | [Nombre] | P0 | ✅ 2026-01-30 |
| 2 | [Nombre] | P1 | ⏳ Pendiente |

**👉 Siguiente acción:** /plan "[implementación #2]"

### 📦 Backlog Desarrollado (pending/)

**`.agents/initial/pending/[nombre].md`**
- [Descripción corta] — Para implementar después

(Después de completar INITIALs activos)
```

#### Si NO hay plan activo ni INITIALs pendientes:
```
## Estado del Proyecto: [Nombre] v[X.X]

### Scope
- ✅ Completadas: [N] features
- 📋 Pendientes: [M] features
- 💡 Backlog: [P] ideas

### Features Pendientes
1. [Feature 1]
2. [Feature 2]

**👉 Siguiente acción:** /plan "[feature pendiente 1]"

O si es cambio pequeño: /do "[descripción]"
```

#### Si todo completado:
```
## Estado del Proyecto: [Nombre] v[X.X]

### Scope
- ✅ Completadas: [N] features
- 📋 Pendientes: 0
- 💡 Backlog: [P] ideas

🎉 ¡Todo el scope completado!

**Opciones:**
1. /plan "[idea del backlog]" - Implementar idea
2. /backlog "[nueva idea]" - Agregar al backlog
3. Actualizar PRD con nuevo scope
```

## Qué NO Lee

- Código fuente (se lee just-in-time cuando se necesita)
- Patterns (se cargan solo si aplican)
- Historial de git

## Notas

- NO usar sub-agents (es operación simple)
- Si no existe PRD.md → sugerir /init
- Si no existe CLAUDE.md → sugerir /init
- Priorizar: Plan activo > INITIAL pendiente > PRD pendiente > Backlog

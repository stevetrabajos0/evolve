---
description: Ejecutar plan fase por fase
argument-hint: [path/to/plan.md] (opcional si solo hay un plan)
---

# Execute - Implementar Plan (v5.4)

## Plan: $ARGUMENTS

## Propósito

Implementar UNA FASE del plan y detenerse.

## Process

### 1. Encontrar Plan

Si no se especifica path:
- Buscar en .agents/plans/
- Si hay UN solo plan → usarlo
- Si hay MÚLTIPLES planes → listar y preguntar cuál
- Si no hay planes → error: "No hay plan activo. Usa /plan primero."

### 2. Leer Plan
- Cargar el archivo de plan
- Encontrar Progress Tracking
- Identificar primera fase/tarea incompleta
- Leer campo `PRD Feature` para saber qué feature corresponde

### 3. Por Cada Tarea de la Fase

```
Para cada tarea incompleta:
  1. Si toca módulo no leído → leer código del módulo
  2. Si hay pattern relevante → verificar que se sigue
  3. Implementar la tarea
  4. Validar (lint al menos)
  5. ACTUALIZAR PLAN: marcar [x]
  6. Continuar con siguiente tarea
```

### 4. Al Completar Fase

1. Correr validación completa:
   ```bash
   npm run lint
   npm run test
   npm run build
   ```
2. Actualizar plan:
   - Marcar fase como ✅ DONE
   - Actualizar Status y Current Phase

### 5. Verificar si es ÚLTIMA FASE

Si todas las fases están ✅:

#### 5.1 Correr Validación Final
```bash
npm run lint && npm run test && npm run build
```

#### 5.2 Si Validación PASA → Auto-completar (v5.5)

**Automáticamente:**
1. Marcar feature como ✅ en PRD (mover de "En Progreso" a "Completado")
2. **Si plan tiene campo `INITIAL:`** → Marcar implementación como ✅ en el INITIAL
3. **Si TODAS las implementaciones del INITIAL están ✅** → Mover INITIAL a `.agents/archived/initials/`
4. Mover plan a `.agents/archived/plans/`

```
🎉 Feature completada!

PRD Feature: "[nombre]" → Marcada como ✅
Plan: .agents/plans/[nombre].md → Archivado en .agents/archived/plans/
INITIAL: .agents/initial/[nombre].md #[N] → Marcada como ✅ (si aplica)
  └─ [Si todas completadas] → Archivado en .agents/archived/initials/

Validación: ✅ PASS

📋 El plan archivado sirve como guía de testing manual.

Siguiente:
- /commit "feat: [descripción de la feature]"

💡 ¿Aprendiste algo que debería ir en CLAUDE.md? (reglas, decisiones)
```

#### 5.3 Si Validación FALLA → Preguntar

```
⚠️ Feature completada pero validación falló.

Errores:
- [lista de errores]

¿Qué quieres hacer?
1. Arreglar errores y reintentar validación
2. Marcar como ✅ de todas formas y archivar plan
3. Mantener plan para continuar después
```

### 6. Reportar (si NO es última fase)

```
✅ Phase [N]/[Total] completada.

Tareas completadas:
- [x] Task N.1: [descripción]
- [x] Task N.2: [descripción]

Validación: [PASS/FAIL]

Siguiente:
- /commit "feat: [descripción basada en fase]"
- /execute (para continuar con Phase [N+1])
```

## Si Falla una Tarea

- NO marcar [x]
- Reportar error específico
- Sugerir solución
- Usuario decide: arreglar y reintentar, o pausar

## Si Falla Validación (durante fase)

- Reportar errores
- Arreglar antes de continuar
- NO marcar fase como completada hasta que pase validación

## Reglas CRÍTICAS

- **NUNCA** usar sub-agents (contexto aislado causa inconsistencias)
- **SIEMPRE** actualizar plan después de cada tarea
- **SIEMPRE** detenerse al final de la fase
- **NUNCA** continuar a siguiente fase automáticamente
- **AUTO-COMPLETAR** al terminar última fase si validación pasa (v5.4)
- **SOLO PREGUNTAR** si validación falla al final

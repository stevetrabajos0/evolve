---
description: Ejecutar cambio de forma estructurada (usa contexto de conversación)
argument-hint: [descripción opcional - si se omite, resume lo discutido]
---

# Do - Modo Estructurado

## Hint: $ARGUMENTS

## Propósito

Transicionar de modo exploratorio/vibecodeo a modo ejecución estructurada.
Usa el contexto de la conversación actual para implementar lo discutido.

## Cuándo Usar

✅ Usar /do cuando:
- Ya discutiste qué hacer en la conversación
- Quieres formalizar un cambio después de vibecodear
- El cambio es pequeño-mediano (1-5 archivos)
- No necesita múltiples fases

❌ NO usar /do cuando:
- Feature grande que necesita fases → /create-initial + /plan
- No has discutido nada aún → describe qué quieres primero
- 6+ archivos o cambio arquitectónico → /plan

## Process

### 1. Resumir Entendimiento
Basado en la conversación:
```
Voy a implementar:
- [Resumen punto 1]
- [Resumen punto 2]
- [Decisiones tomadas]

¿Es correcto?
```

Si hay ambigüedad → preguntar antes de continuar.

### 2. Just-in-Time Reading
- Leer archivos que se van a modificar
- Entender estructura actual

### 3. Implementar
- Hacer los cambios
- Seguir patrones existentes del codebase

### 4. Validar
```bash
npm run lint
npm run build
# npm run test (si hay tests relevantes)
```

### 5. Reportar

```
✅ Implementación completada.

Resumen de lo que se hizo:
- [Cambio 1]
- [Cambio 2]

Archivos modificados:
- path/to/file1 - [qué se hizo]
- path/to/file2 - [qué se hizo]

Validación: PASS

Siguiente: /commit
```

## Variantes de Uso

```bash
/do                              # Resume lo discutido y ejecuta
/do "solo el schema"             # Scope parcial de lo discutido
/do "agregar campo phone"        # Descripción específica (modo legacy)
```

## Reglas

- SIEMPRE resumir entendimiento antes de implementar
- Si no hay conversación previa → pedir descripción
- Si el cambio crece → sugerir /create-initial + /plan
- NO usar sub-agents
- Validar ANTES de reportar éxito

---
description: Fix urgente sin ceremonia
argument-hint: [descripción del bug]
---

# Hotfix - Fix Urgente

## Bug: $ARGUMENTS

## Propósito

Arreglar bugs críticos lo más rápido posible.

## Process

### 1. Identificar el Problema
- Leer error/descripción
- Localizar archivo(s) afectado(s)

### 2. Fix Directo
- Implementar solución mínima
- NO refactorizar código adyacente
- NO agregar features

### 3. Validar
```bash
npm run lint
npm run test
npm run build
```

### 4. Reportar

```
🔧 Hotfix aplicado.

Problema: [descripción]
Solución: [qué se hizo]

Archivos modificados:
- path/to/file - [cambio]

Validación: PASS

Siguiente: /commit "fix: [descripción]"
```

## Reglas

- MÍNIMA intervención
- NO refactorizar
- NO agregar features
- Solo arreglar el bug reportado

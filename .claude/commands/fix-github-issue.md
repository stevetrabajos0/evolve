---
description: Arreglar un issue de GitHub y crear PR automáticamente
argument-hint: [número-de-issue]
---

# Fix GitHub Issue

## Issue a Resolver

Número de issue: `$ARGUMENTS`

---

## Proceso

### 1. Obtener Detalles del Issue

Usar GitHub CLI para leer el issue:
!`gh issue view $ARGUMENTS`

Extraer:
- Título del issue
- Descripción del problema
- Labels (si hay)
- Cualquier contexto adicional en comentarios

### 2. Analizar el Problema

- Entender qué se reporta o solicita
- Identificar archivos relevantes en el codebase
- Determinar el approach para la solución

### 3. Crear Branch de Fix

```bash
git checkout -b fix/issue-$ARGUMENTS
```

### 4. Implementar la Solución

- Hacer los cambios necesarios
- Seguir patrones del codebase
- Mantener cambios mínimos y enfocados

### 5. Validar

- Correr tests relacionados
- Verificar que el fix resuelve el issue
- Asegurar que no hay regresiones

### 6. Commit y Push

```bash
git add .
git commit -m "fix: [descripción breve del fix]

Closes #$ARGUMENTS"
git push -u origin fix/issue-$ARGUMENTS
```

### 7. Crear Pull Request

```bash
gh pr create \
  --title "Fix #$ARGUMENTS: [título del issue]" \
  --body "## Resumen
[Descripción de los cambios]

## Issue Relacionado
Closes #$ARGUMENTS

## Cambios Realizados
- [Cambio 1]
- [Cambio 2]

## Testing
- [Cómo se verificó el fix]"
```

---

## Output

Reportar:
- URL del PR creado
- Resumen de los cambios
- Tests que verifican el fix
- Cualquier consideración adicional

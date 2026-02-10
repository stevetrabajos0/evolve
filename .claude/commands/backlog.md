---
description: Agregar idea al backlog de PRD
argument-hint: [descripción de la idea]
---

# Backlog - Registrar Idea

## Idea: $ARGUMENTS

## Propósito

Agregar una idea al backlog sin toda la ceremonia de planning.

## Process

### 1. Leer PRD.md
Encontrar sección "Backlog"

### 2. Agregar Entrada

```markdown
## Backlog
- [ ] [Idea existente 1]
- [ ] [Idea existente 2]
- [ ] $ARGUMENTS  ← AGREGAR
```

### 3. Confirmar

```
✅ Agregado al backlog.

PRD.md actualizado:
- Backlog: [N] items

Cuando quieras implementar: /plan "[idea]"
```

## Reglas

- Solo agregar al backlog, no modificar scope
- Una línea por idea
- No necesita detalles extensos (eso va en /plan)

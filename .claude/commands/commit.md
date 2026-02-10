---
description: Create atomic commit with appropriate tag
---

# Commit - Crear Commit Atómico

## Propósito

Crear commit con mensaje descriptivo basado en el contexto actual.

## Process

### 1. Detectar Contexto

Buscar plan activo en .agents/plans/:
- Si existe → leer fase actual y tareas completadas
- Si no existe → commit genérico

### 2. Analizar Cambios

```bash
git status
git diff --staged
```

### 3. Determinar Tipo de Commit

| Tipo | Cuándo |
|------|--------|
| feat | Nueva funcionalidad |
| fix | Corrección de bug |
| refactor | Reestructuración sin cambio funcional |
| docs | Solo documentación |
| style | Formato, no afecta código |
| test | Agregar o modificar tests |
| chore | Mantenimiento |

### 4. Generar Mensaje

Si hay plan activo:
```
[tipo]: [descripción de fase completada]

Phase [N]: [nombre de fase]
- [tarea 1 completada]
- [tarea 2 completada]
```

Si no hay plan:
```
[tipo]: [descripción breve del cambio]
```

### 5. Ejecutar Commit

```bash
git add [archivos relevantes]
git commit -m "[mensaje]"
```

### 6. Reportar

```
✅ Commit creado.

[hash corto] [tipo]: [mensaje]

Archivos incluidos:
- [archivo 1]
- [archivo 2]

Siguiente:
- /execute (continuar con siguiente fase)
- /push (si quieres subir cambios)
```

## Reglas

- NO hacer commit de archivos sensibles (.env, credentials)
- Preferir commits atómicos (una cosa por commit)
- Si hay cambios sin relación al plan → preguntar si commitear por separado
- Present tense ("add" not "added")
- No period at end of subject
- Body explains WHY, not WHAT

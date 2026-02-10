---
description: Run comprehensive project validation
---

# Validate Project

Run all validation commands and report results.

## 1. Linting

```bash
# Python
ruff check . 2>/dev/null || pylint **/*.py 2>/dev/null || echo "No Python linter"

# Node
npm run lint 2>/dev/null || npx eslint . 2>/dev/null || echo "No JS linter"
```

## 2. Type Checking

```bash
# Python
mypy . 2>/dev/null || pyright 2>/dev/null || echo "No type checker"

# Node
npx tsc --noEmit 2>/dev/null || echo "No TS config"
```

## 3. Tests

```bash
# Python
pytest -v 2>/dev/null || python -m unittest discover 2>/dev/null || echo "No Python tests"

# Node
npm test 2>/dev/null || echo "No JS tests"
```

## 4. Coverage (optional)

```bash
# Python
pytest --cov=. --cov-report=term-missing 2>/dev/null || echo "No coverage"

# Node
npm run test:coverage 2>/dev/null || echo "No coverage"
```

## 5. Build (if applicable)

```bash
npm run build 2>/dev/null || echo "No build step"
```

## Summary Report

Provide:

| Check | Status |
|-------|--------|
| Linting | PASS/FAIL |
| Types | PASS/FAIL/SKIP |
| Tests | X passed, Y failed |
| Coverage | X% |
| Build | PASS/FAIL/SKIP |

**Overall: PASS / FAIL**

List any errors or warnings found.

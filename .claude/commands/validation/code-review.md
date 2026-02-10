---
description: Technical code review for quality and bugs
---

# Code Review

## Philosophy

- Simplicity is the ultimate sophistication
- Code is read far more than written
- The best code is often the code you don't write

## What to Review

First, understand standards:
- Read CLAUDE.md
- Read README.md

Then examine changes:
```bash
git status
git diff HEAD
git diff --stat HEAD
git ls-files --others --exclude-standard
```

Read each changed/new file **in full** (not just diff).

## Review Checklist

### 1. Logic Errors
- Off-by-one errors
- Incorrect conditionals
- Missing error handling
- Race conditions

### 2. Security Issues
- Injection vulnerabilities
- Insecure data handling
- Exposed secrets/keys

### 3. Performance
- N+1 queries
- Inefficient algorithms
- Memory leaks

### 4. Code Quality
- DRY violations
- Overly complex functions
- Poor naming
- Missing types

### 5. Standards
- Project conventions
- Linting standards
- Testing patterns

## Output

Save to `.agents/code-reviews/{date}-review.md`

For each issue:
```
severity: critical|high|medium|low
file: path/to/file
line: 42
issue: [description]
suggestion: [fix]
```

If clean: "Code review passed. No issues detected."

**Flag security issues as CRITICAL.**

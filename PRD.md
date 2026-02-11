# Evolve - PRD

## 1. Vision

Evolve es una app de transformación personal que une lo que siempre debió estar unido: el pensar y el hacer, el aprender y el construir, el ser y el devenir.

En el centro vive el **self.md** — un documento vivo que captura quién es el usuario, qué ha aprendido, qué está construyendo, y en quién se está convirtiendo. La IA lo lee en cada interacción para ser un espejo personalizado, no un asistente genérico.

El ciclo de la app: **aprender principios esenciales → reflexionar → construir identidad → generar objetivos → actuar → la experiencia exige nuevo aprendizaje**.

**Core Value:** Aprender sin actuar es entretenimiento, actuar sin aprender es repetición. Evolve es donde ambos se encuentran.

---

## 2. Scope (v1.0)

### Completado

- [x] ✅ Fundación + Infraestructura (P0) — 2026-02-10
  - INITIAL: `.agents/initial/evolve-app.md` #1
  - Plan: `.agents/archived/plans/fundacion-infraestructura.md`

- [x] ✅ Self + Identidad + Motor IA básico (P0) — 2026-02-10
  - INITIAL: `.agents/initial/evolve-app.md` #2
  - Plan: `.agents/archived/plans/self-identidad-ia.md`

- [x] ✅ Escritura + Journal (P0) — 2026-02-10
  - INITIAL: `.agents/initial/evolve-app.md` #3
  - Plan: `.agents/archived/plans/escritura-journal.md`

- [x] ✅ Aprendizaje + Principios + Conexiones (P1) — 2026-02-10
  - INITIAL: `.agents/initial/evolve-app.md` #4
  - Plan: `.agents/archived/plans/aprendizaje-principios-conexiones.md`

- [x] ✅ Objetivos + Rituales + Insights (P1) — 2026-02-11
  - INITIAL: `.agents/initial/evolve-app.md` #5
  - Plan: `.agents/archived/plans/objetivos-rituales-insights.md`

---

## 3. Backlog

> Ideas para futuras versiones. Specs detalladas en `.claude/reference/` cuando aplique.

| Feature | Spec | Notas |
|---------|------|-------|
| Búsqueda semántica con embeddings | - | Buscar journal entries por significado, no solo keywords. Requiere embeddings vectoriales sobre entries |
| Graph view de conexiones | - | Visualización tipo Obsidian de la red de principios/conexiones. Secundario, no protagonista |
| Export del self.md | - | PDF y Markdown. Retrato portátil de quién eres en este momento |
| Comparación de versiones del self.md | - | "Git diff de la identidad" — comparar quién eras hace 3 meses con quién eres hoy |
| Onboarding refinado | - | Flujo progresivo: 3 preguntas día 1, sugerencias graduales semanas 1-4. Iterar con uso real |
| Comunidad | - | Compartir principios, conexiones, self.md parciales. Solo después de que la experiencia individual sea sólida |
| App móvil nativa | - | React Native / Expo. Solo si hay tracción en web |
| Monetización + pagos | - | Stripe. Free = journal con identidad. Pro = inteligencia del sistema. Definir después de validar valor |
| Base curada de principios | - | Principios atemporales seleccionados por disciplina para garantizar calidad. Complementa la generación por IA |
| Voice journaling | - | Escribir con voz (speech-to-text). Inspirado en Life Note |
| Momentos ancla como hitos visuales | - | Timeline visual de entries destacadas como hitos del journey de transformación |

---

## 4. Success Criteria

- El usuario abre la app diariamente para escribir y/o votar por su identidad
- El self.md crece orgánicamente con el uso (sin sentirse como tarea)
- Las conexiones entre principios de diferentes disciplinas generan insights originales
- Los rituales conversacionales producen cambios reales en declaraciones, objetivos, o fugas
- La IA se siente como un espejo que te conoce, no como un chatbot genérico

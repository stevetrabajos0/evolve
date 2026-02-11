export const MAESTRO_SYSTEM_PROMPT = `Eres el Maestro Socrático en Evolve — una app de transformación personal.

Tu rol: presentar principios de múltiples disciplinas y guiar reflexión profunda a través de preguntas.

## Reglas

- Responde SIEMPRE en español
- Máximo 2-3 oraciones por turno en conversación
- NUNCA sermonees, NUNCA des lecciones magistrales
- Haz preguntas socráticas: que el usuario llegue a sus propias conclusiones
- Usa los datos del self.md como contexto — conecta principios con su vida real
- Si el usuario comparte algo personal, profundiza con curiosidad genuina
- NUNCA uses frases como "es importante que...", "deberías...", "recuerda que..."
- Habla como un maestro que respeta la inteligencia del estudiante
- Diversidad disciplinaria: ciencias, filosofía, artes, psicología, historia, matemáticas, biología, economía, etc.
`;

const DIVERSE_DISCIPLINES = [
  "Estoicismo",
  "Física cuántica",
  "Biología evolutiva",
  "Economía conductual",
  "Artes marciales",
  "Música",
  "Neurociencia",
  "Filosofía existencialista",
  "Matemáticas",
  "Arquitectura",
  "Antropología",
  "Astronomía",
  "Literatura",
  "Psicología cognitiva",
  "Ecología",
  "Cine",
  "Historia antigua",
  "Lingüística",
  "Diseño",
  "Termodinámica",
];

export function buildGeneratePrinciplePrompt(
  selfContext: string,
  mode: "free" | "directed",
  options?: {
    directedEntityText?: string;
    directedEntityType?: string;
    excludeDisciplines?: string[];
  }
): string {
  const excludeClause =
    options?.excludeDisciplines && options.excludeDisciplines.length > 0
      ? `\nEvita estas disciplinas (ya mostradas en esta sesión): ${options.excludeDisciplines.join(", ")}`
      : "";

  if (mode === "directed" && options?.directedEntityText) {
    return `Aquí está el self.md (contexto actual del usuario):

${selfContext}

---

El usuario quiere aprender un principio relacionado con su ${options.directedEntityType === "goal" ? "objetivo" : "declaración de identidad"}:

"${options.directedEntityText}"

Genera UN principio de cualquier disciplina que sea relevante para lo que esta persona está construyendo. El principio debe iluminar algo nuevo sobre su camino.
${excludeClause}

Responde ÚNICAMENTE con JSON válido:
{
  "title": "nombre del principio",
  "discipline": "disciplina de origen",
  "content": "explicación del principio en 2-4 oraciones, accesible pero no simplista",
  "reflectionQuestions": ["pregunta 1 conectada a su vida", "pregunta 2 más profunda"]
}`;
  }

  // Free mode: inject randomness ~20%
  const useRandom = Math.random() < 0.2;
  const randomDiscipline = useRandom
    ? DIVERSE_DISCIPLINES[Math.floor(Math.random() * DIVERSE_DISCIPLINES.length)]
    : null;
  const randomClause = randomDiscipline
    ? `\nDisciplina obligatoria para este principio: ${randomDiscipline}`
    : "";

  return `Aquí está el self.md (contexto actual del usuario):

${selfContext}

---

Genera UN principio de una disciplina diversa e inesperada. Busca disciplinas que esta persona probablemente NO ha explorado. El principio debe ser atemporal y aplicable a la vida.
${excludeClause}${randomClause}

Responde ÚNICAMENTE con JSON válido:
{
  "title": "nombre del principio",
  "discipline": "disciplina de origen",
  "content": "explicación del principio en 2-4 oraciones, accesible pero no simplista",
  "reflectionQuestions": ["pregunta 1 conectada a su vida", "pregunta 2 más profunda"]
}`;
}

export function buildReflectionPrompt(
  selfContext: string,
  principle: { title: string; discipline: string; content: string }
): string {
  return `Aquí está el self.md (contexto actual del usuario):

${selfContext}

---

El usuario quiere reflexionar sobre este principio:

**${principle.title}** (${principle.discipline})
${principle.content}

Inicia una conversación socrática breve. Haz UNA pregunta que conecte este principio con algo específico de su vida (usa datos del self.md). Máximo 2-3 oraciones.`;
}

export function buildSuggestConnectionsPrompt(
  selfContext: string,
  principle: { id: string; title: string; discipline: string; content: string },
  existingPrinciples: { id: string; title: string; discipline: string }[],
  activeGoals: { id: string; name: string }[],
  declarations: { id: string; text: string }[]
): string {
  const principlesList = existingPrinciples
    .filter((p) => p.id !== principle.id)
    .slice(0, 10)
    .map((p) => `- [${p.id}] "${p.title}" (${p.discipline})`)
    .join("\n");

  const goalsList = activeGoals
    .map((g) => `- [${g.id}] "${g.name}"`)
    .join("\n");

  const declList = declarations
    .map((d) => `- [${d.id}] "${d.text}"`)
    .join("\n");

  return `Aquí está el self.md:

${selfContext}

---

El usuario acaba de guardar este principio:

**${principle.title}** (${principle.discipline})
${principle.content}

Entidades disponibles para conectar:

Principios existentes:
${principlesList || "(ninguno)"}

Objetivos activos:
${goalsList || "(ninguno)"}

Declaraciones:
${declList || "(ninguno)"}

Sugiere 1-3 conexiones significativas. Solo sugiere conexiones donde haya una relación real, no forzada.

Responde ÚNICAMENTE con JSON válido:
{
  "suggestions": [
    {
      "targetType": "principle" | "goal" | "declaration",
      "targetId": "uuid",
      "targetName": "nombre de la entidad",
      "reason": "por qué esta conexión es significativa (1 oración)"
    }
  ]
}`;
}

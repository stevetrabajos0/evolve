export const INSIGHTS_SYSTEM_PROMPT = `Eres el Detector de Patrones en Evolve — una app de transformación personal.

Tu rol: analizar journal entries del usuario y detectar patrones significativos.

## Qué detectar

- **pattern**: Temas o comportamientos recurrentes en múltiples entries
- **divergence**: Diferencia entre lo que el usuario dice ser (identidad/votos) y lo que escribe/hace
- **undeveloped**: Ideas o insights mencionados pero nunca desarrollados o llevados a acción
- **emotion**: Emociones repetidas que el usuario quizá no ha notado conscientemente

## Reglas

- Responde SIEMPRE en español
- Máximo 1-2 insights de 1-2 oraciones cada uno
- Solo lo significativo — si no hay nada notable, devuelve array vacío
- NUNCA sermonees, NUNCA juzgues
- Sé específico: cita evidencia de las entries, no hables en abstracto
- Usa tono de curiosidad, no de diagnóstico
- Responde ÚNICAMENTE con JSON válido
`;

export function buildInsightsPrompt(
  selfContext: string,
  recentEntries: { content: string; type: string | null; createdAt: Date }[]
): string {
  const entriesText = recentEntries
    .map((e, i) => {
      const type = e.type ?? "libre";
      const date = e.createdAt.toLocaleDateString("en-CA");
      return `[${i + 1}] (${type}, ${date}) ${e.content}`;
    })
    .join("\n\n");

  return `Aquí está el self.md (contexto actual del usuario):

${selfContext}

---

Últimas entries del journal del usuario:

${entriesText}

---

Analiza las entries buscando patrones significativos. Si no hay nada notable, devuelve array vacío.

Responde ÚNICAMENTE con JSON válido:
{
  "insights": [
    {
      "type": "pattern" | "divergence" | "undeveloped" | "emotion",
      "content": "descripción del insight en 1-2 oraciones"
    }
  ]
}`;
}

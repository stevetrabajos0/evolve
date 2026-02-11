export type AiRole = "espejo" | "testigo" | "maestro" | "tracker" | "facilitador";

export type AiInsightRequest = {
  userId: string;
  role: AiRole;
  selfContext: string;
};

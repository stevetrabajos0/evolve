export type AiRole = "espejo" | "testigo" | "maestro" | "tracker";

export type AiInsightRequest = {
  userId: string;
  role: AiRole;
  selfContext: string;
};

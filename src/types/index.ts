import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type {
  users,
  identityDeclarations,
  votes,
  goals,
  principles,
  journalEntries,
  connections,
  leaks,
  rituals,
} from "@/db/schema";

// ── Base Models (inferred from Drizzle schema) ──

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

export type Declaration = InferSelectModel<typeof identityDeclarations>;
export type NewDeclaration = InferInsertModel<typeof identityDeclarations>;

export type Vote = InferSelectModel<typeof votes>;
export type NewVote = InferInsertModel<typeof votes>;

export type Goal = InferSelectModel<typeof goals>;
export type NewGoal = InferInsertModel<typeof goals>;

export type Principle = InferSelectModel<typeof principles>;
export type NewPrinciple = InferInsertModel<typeof principles>;

export type JournalEntry = InferSelectModel<typeof journalEntries>;
export type NewJournalEntry = InferInsertModel<typeof journalEntries>;

export type Connection = InferSelectModel<typeof connections>;
export type NewConnection = InferInsertModel<typeof connections>;

export type Leak = InferSelectModel<typeof leaks>;
export type NewLeak = InferInsertModel<typeof leaks>;

export type Ritual = InferSelectModel<typeof rituals>;
export type NewRitual = InferInsertModel<typeof rituals>;

// ── Journal AI Types ──

export type JournalInsightType = "pattern" | "connection" | "question";
export type JournalInsight = { type: JournalInsightType; content: string };
export type JournalAiInsights = {
  insights: JournalInsight[];
  suggestedType: JournalEntry["type"] | null;
  suggestedTypeReason: string | null;
};

// ── Journal Filters ──

export type JournalFilters = {
  search?: string;
  type?: JournalEntry["type"];
  dateFrom?: string;
  dateTo?: string;
  anchorsOnly?: boolean;
};

// ── Principle Types ──

export type PrincipleFilters = {
  search?: string;
  discipline?: string;
  mode?: Principle["mode"];
  hasConnections?: boolean;
};

export type ConnectionWithDetails = Connection & {
  sourceName: string;
  targetName: string;
};

export type PrincipleWithConnections = Principle & {
  connections: ConnectionWithDetails[];
};

export type ConnectableEntity = {
  id: string;
  type: "principle" | "goal" | "declaration" | "entry";
  name: string;
};

export type ConnectableEntities = {
  principles: ConnectableEntity[];
  goals: ConnectableEntity[];
  declarations: ConnectableEntity[];
  entries: ConnectableEntity[];
};

export type GeneratedPrinciple = {
  title: string;
  discipline: string;
  content: string;
  reflectionQuestions: string[];
};

// ── Goal Types ──

export type GoalWithDeclaration = Goal & {
  declarationText: string | null;
};

export type GoalFormData = {
  type: Goal["type"];
  declarationId?: string | null;
  // Linear fields
  destination?: string | null;
  targetDate?: string | null;
  mainLever?: string | null;
  currentMetric?: string | null;
  targetMetric?: string | null;
  // Exponential fields
  field?: string | null;
  seedDescription?: string | null;
  volumeTarget?: number | null;
  commitmentPeriod?: string | null;
  commitmentStart?: string | null;
  signalToObserve?: string | null;
};

// ── Ritual Types ──

export type RitualConversation = {
  role: "user" | "assistant";
  content: string;
}[];

export type WeeklyPeriodData = {
  votesPerDeclaration: {
    text: string;
    votedDays: number;
    totalDays: number;
  }[];
  goalMetricDeltas: {
    name: string;
    type: "linear" | "exponential";
    delta: string;
  }[];
  seedsLaunched: number;
  activeLeaks: string[];
  entriesCount: number;
};

export type MonthlyPeriodData = {
  voteConsistencyPercent: number;
  goalMilestones: string[];
  principlesCount: number;
  entriesCount: number;
  leaksOverview: { description: string; isActive: boolean }[];
};

// ── Proactive Insight Types ──

export type ProactiveInsight = {
  type: "pattern" | "divergence" | "undeveloped" | "emotion";
  content: string;
};

// ── Derived Types ──

export type DeclarationWithVote = Declaration & {
  todayVote: Vote | null;
  streak: number;
};

export type SelfPortraitData = {
  user: User;
  declarations: DeclarationWithVote[];
  nuclearDeclaration: DeclarationWithVote | null;
  goals: Goal[];
  hasWaitlist: boolean;
  recentPrinciples: (Principle & { connectionCount: number })[];
  leaks: Leak[];
  context: UserContext;
};

export type UserContext = {
  voteStreak: number;
  lastRitualDate: string | null;
  lastWeeklyRitualDate: string | null;
  lastMonthlyRitualDate: string | null;
  totalPrinciples: number;
  totalEntries: number;
};

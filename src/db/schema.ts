import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";

// ── Enums ──

export const declarationTypeEnum = pgEnum("declaration_type", [
  "nuclear",
  "character",
  "behavior",
]);

export const goalTypeEnum = pgEnum("goal_type", ["linear", "exponential"]);

export const principleModeEnum = pgEnum("principle_mode", [
  "free",
  "directed",
]);

export const entryTypeEnum = pgEnum("entry_type", [
  "reflection",
  "idea",
  "vent",
  "essay",
  "question",
]);

export const connectionEntityTypeEnum = pgEnum("connection_entity_type", [
  "principle",
  "goal",
  "declaration",
  "entry",
]);

export const ritualTypeEnum = pgEnum("ritual_type", [
  "daily_morning",
  "daily_night",
  "weekly",
  "monthly",
]);

// ── Tables ──

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull(),
  name: text("name").notNull().default(""),
  nuclearDeclaration: text("nuclear_declaration"),
  currentContext: jsonb("current_context"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const identityDeclarations = pgTable("identity_declarations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  type: declarationTypeEnum("type").notNull(),
  text: text("text").notNull(),
  minimumVote: integer("minimum_vote").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  retiredAt: timestamp("retired_at"),
  retirementReason: text("retirement_reason"),
});

export const votes = pgTable("votes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  declarationId: uuid("declaration_id")
    .notNull()
    .references(() => identityDeclarations.id),
  date: date("date").notNull(),
  voted: boolean("voted").notNull(),
  note: text("note"),
});

export const goals = pgTable("goals", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  type: goalTypeEnum("type").notNull(),
  declarationId: uuid("declaration_id").references(
    () => identityDeclarations.id
  ),
  isActive: boolean("is_active").notNull().default(true),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  abandonedAt: timestamp("abandoned_at"),
  completionLearning: text("completion_learning"),
  abandonmentReason: text("abandonment_reason"),
  // Linear goal fields
  destination: text("destination"),
  targetDate: date("target_date"),
  mainLever: text("main_lever"),
  currentMetric: text("current_metric"),
  targetMetric: text("target_metric"),
  // Exponential goal fields
  field: text("field"),
  seedDescription: text("seed_description"),
  volumeTarget: integer("volume_target"),
  commitmentPeriod: text("commitment_period"),
  commitmentStart: date("commitment_start"),
  signalToObserve: text("signal_to_observe"),
  seedsLaunched: integer("seeds_launched").notNull().default(0),
});

export const principles = pgTable("principles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  discipline: text("discipline").notNull(),
  content: text("content").notNull(),
  reflection: text("reflection"),
  learnedAt: timestamp("learned_at").notNull().defaultNow(),
  mode: principleModeEnum("mode").notNull(),
});

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  type: entryTypeEnum("type"),
  aiInsights: jsonb("ai_insights"),
  isAnchor: boolean("is_anchor").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const connections = pgTable("connections", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  sourceType: connectionEntityTypeEnum("source_type").notNull(),
  sourceId: uuid("source_id").notNull(),
  targetType: connectionEntityTypeEnum("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  synthesis: text("synthesis"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const leaks = pgTable("leaks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  description: text("description").notNull(),
  friction: text("friction"),
  effectiveness: text("effectiveness"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rituals = pgTable("rituals", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  type: ritualTypeEnum("type").notNull(),
  date: date("date").notNull(),
  completed: boolean("completed").notNull().default(false),
  conversation: jsonb("conversation"),
  insights: jsonb("insights"),
});

import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENUMS ===
export const userRoles = ["talent", "client", "staff"] as const;
export const contentTypes = ["listing", "talent_post"] as const;
export const contentStatus = ["pending_review", "approved", "changes_requested", "rejected", "inactive"] as const;
export const listingCategories = ["komparse", "schauspiel", "protagonist", "influencer"] as const;
export const conversationTypes = ["application", "support"] as const;

// === TABLES ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").unique().notNull(),
  password: text("password").notNull(),
  role: text("role", { enum: userRoles }).notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  isBlocked: boolean("is_blocked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const profilesTalent = pgTable("profiles_talent", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  age: integer("age"),
  city: text("city"),
  bio: text("bio"),
  photos: text("photos").array(),
  height: text("height"),
  socialLinks: jsonb("social_links"),
});

export const profilesClient = pgTable("profiles_client", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  companyName: text("company_name"),
  contactName: text("contact_name"),
  city: text("city"),
  description: text("description"),
  logo: text("logo"),
  website: text("website"),
});

export const contents = pgTable("contents", {
  id: serial("id").primaryKey(),
  type: text("type", { enum: contentTypes }).notNull(),
  ownerId: integer("owner_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  body: text("body").notNull(), // description
  city: text("city"),
  category: text("category", { enum: listingCategories }), // Only for listings
  isPaid: boolean("is_paid").default(false),
  compensationText: text("compensation_text"),
  requirements: text("requirements"),
  mediaUrls: text("media_urls").array(),
  status: text("status", { enum: contentStatus }).default("pending_review"),
  reviewNote: text("review_note"), // For moderation feedback
  createdAt: timestamp("created_at").defaultNow(),
});

export const applications = pgTable("applications", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull().references(() => contents.id),
  talentId: integer("talent_id").notNull().references(() => users.id),
  message: text("message"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  type: text("type", { enum: conversationTypes }).notNull(),
  contentId: integer("content_id").references(() => contents.id), // Link to listing if application
  applicationId: integer("application_id").references(() => applications.id),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  participant1Id: integer("participant1_id").notNull().references(() => users.id),
  participant2Id: integer("participant2_id").notNull().references(() => users.id),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id),
  senderId: integer("sender_id").notNull().references(() => users.id),
  text: text("text").notNull(),
  isSystem: boolean("is_system").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ one, many }) => ({
  talentProfile: one(profilesTalent, {
    fields: [users.id],
    references: [profilesTalent.userId],
  }),
  clientProfile: one(profilesClient, {
    fields: [users.id],
    references: [profilesClient.userId],
  }),
  contents: many(contents),
}));

export const contentsRelations = relations(contents, ({ one, many }) => ({
  owner: one(users, {
    fields: [contents.ownerId],
    references: [users.id],
  }),
  applications: many(applications),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  listing: one(contents, {
    fields: [applications.listingId],
    references: [contents.id],
  }),
  talent: one(users, {
    fields: [applications.talentId],
    references: [users.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  messages: many(messages),
  participant1: one(users, { fields: [conversations.participant1Id], references: [users.id] }),
  participant2: one(users, { fields: [conversations.participant2Id], references: [users.id] }),
  content: one(contents, { fields: [conversations.contentId], references: [contents.id] }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

// === SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, isBlocked: true, createdAt: true });
export const insertTalentProfileSchema = createInsertSchema(profilesTalent).omit({ id: true, userId: true });
export const insertClientProfileSchema = createInsertSchema(profilesClient).omit({ id: true, userId: true });
export const insertContentSchema = createInsertSchema(contents).omit({ id: true, ownerId: true, status: true, reviewNote: true, createdAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, talentId: true, status: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, senderId: true, isSystem: true, readAt: true, createdAt: true });

// === TYPES ===

export type User = typeof users.$inferSelect;
export type Content = typeof contents.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type TalentProfile = typeof profilesTalent.$inferSelect;
export type ClientProfile = typeof profilesClient.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertContent = z.infer<typeof insertContentSchema>;

// Extended types for responses
export type UserWithProfile = User & {
  talentProfile?: TalentProfile | null;
  clientProfile?: ClientProfile | null;
};

export type ContentWithUser = Content & {
  owner: UserWithProfile;
};

export type ConversationWithParticipants = Conversation & {
  participant1: User;
  participant2: User;
  content?: Content;
  lastMessage?: Message;
};

import { db } from "./db";
import { 
  users, profilesTalent, profilesClient, contents, applications, conversations, messages,
  type User, type InsertUser, type Content, type InsertContent, type Application, type Conversation, type Message,
  type TalentProfile, type ClientProfile, type InsertTalentProfile, type InsertClientProfile
} from "@shared/schema";
import { eq, or, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Profiles
  getTalentProfile(userId: number): Promise<TalentProfile | undefined>;
  getClientProfile(userId: number): Promise<ClientProfile | undefined>;
  updateTalentProfile(userId: number, profile: InsertTalentProfile): Promise<TalentProfile>;
  updateClientProfile(userId: number, profile: InsertClientProfile): Promise<ClientProfile>;
  
  // Content (Listings & Posts)
  getContents(filters?: { type?: string; category?: string; isPaid?: boolean; status?: string }): Promise<(Content & { owner: User })[]>;
  getContent(id: number): Promise<(Content & { owner: User }) | undefined>;
  createContent(content: InsertContent & { ownerId: number }): Promise<Content>;
  updateContentStatus(id: number, status: string, reviewNote?: string): Promise<Content>;
  
  // Applications
  createApplication(app: { listingId: number; talentId: number; message?: string }): Promise<Application>;
  getApplicationsForListing(listingId: number): Promise<(Application & { talent: User })[]>;
  getApplicationsByTalent(talentId: number): Promise<(Application & { listing: Content })[]>;
  
  // Conversations & Messages
  getConversations(userId: number): Promise<(Conversation & { otherUser: User, lastMessage?: Message })[]>;
  getConversation(id: number): Promise<(Conversation & { messages: Message[] }) | undefined>;
  createConversation(conv: { type: string; participant1Id: number; participant2Id: number; contentId?: number; applicationId?: number }): Promise<Conversation>;
  createMessage(msg: { conversationId: number; senderId: number; text: string; isSystem?: boolean }): Promise<Message>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    
    // Initialize empty profile based on role
    if (insertUser.role === 'talent') {
      await db.insert(profilesTalent).values({ userId: user.id });
    } else if (insertUser.role === 'client') {
      await db.insert(profilesClient).values({ userId: user.id });
    }
    
    return user;
  }

  // Profiles
  async getTalentProfile(userId: number): Promise<TalentProfile | undefined> {
    const [profile] = await db.select().from(profilesTalent).where(eq(profilesTalent.userId, userId));
    return profile;
  }

  async getClientProfile(userId: number): Promise<ClientProfile | undefined> {
    const [profile] = await db.select().from(profilesClient).where(eq(profilesClient.userId, userId));
    return profile;
  }

  async updateTalentProfile(userId: number, profile: InsertTalentProfile): Promise<TalentProfile> {
    const [updated] = await db
      .update(profilesTalent)
      .set(profile)
      .where(eq(profilesTalent.userId, userId))
      .returning();
    return updated;
  }

  async updateClientProfile(userId: number, profile: InsertClientProfile): Promise<ClientProfile> {
    const [updated] = await db
      .update(profilesClient)
      .set(profile)
      .where(eq(profilesClient.userId, userId))
      .returning();
    return updated;
  }

  // Content
  async getContents(filters?: { type?: string; category?: string; isPaid?: boolean; status?: string }): Promise<(Content & { owner: User })[]> {
    const conditions = [];
    if (filters?.type) conditions.push(eq(contents.type, filters.type as any));
    if (filters?.category) conditions.push(eq(contents.category, filters.category as any));
    if (filters?.isPaid !== undefined) conditions.push(eq(contents.isPaid, filters.isPaid));
    if (filters?.status) conditions.push(eq(contents.status, filters.status as any));
    else conditions.push(eq(contents.status, 'approved')); // Default to approved only unless specified

    const query = db.select().from(contents)
      .leftJoin(users, eq(contents.ownerId, users.id))
      .orderBy(desc(contents.createdAt));

    if (conditions.length > 0) {
      // @ts-ignore
      query.where(and(...conditions));
    }

    const rows = await query;
    return rows.map(r => ({ ...r.contents, owner: r.users! }));
  }

  async getContent(id: number): Promise<(Content & { owner: User }) | undefined> {
    const [row] = await db.select()
      .from(contents)
      .leftJoin(users, eq(contents.ownerId, users.id))
      .where(eq(contents.id, id));
    
    if (!row) return undefined;
    return { ...row.contents, owner: row.users! };
  }

  async createContent(content: InsertContent & { ownerId: number }): Promise<Content> {
    const [created] = await db.insert(contents).values(content).returning();
    return created;
  }

  async updateContentStatus(id: number, status: string, reviewNote?: string): Promise<Content> {
    const [updated] = await db.update(contents)
      .set({ status: status as any, reviewNote })
      .where(eq(contents.id, id))
      .returning();
    return updated;
  }

  // Applications
  async createApplication(app: { listingId: number; talentId: number; message?: string }): Promise<Application> {
    const [created] = await db.insert(applications).values(app).returning();
    return created;
  }

  async getApplicationsForListing(listingId: number): Promise<(Application & { talent: User })[]> {
    const rows = await db.select()
      .from(applications)
      .leftJoin(users, eq(applications.talentId, users.id))
      .where(eq(applications.listingId, listingId));
    
    return rows.map(r => ({ ...r.applications, talent: r.users! }));
  }

  async getApplicationsByTalent(talentId: number): Promise<(Application & { listing: Content })[]> {
    const rows = await db.select()
      .from(applications)
      .leftJoin(contents, eq(applications.listingId, contents.id))
      .where(eq(applications.talentId, talentId));
      
    return rows.map(r => ({ ...r.applications, listing: r.contents! }));
  }

  // Conversations
  async getConversations(userId: number): Promise<(Conversation & { otherUser: User, lastMessage?: Message })[]> {
    const rows = await db.select()
      .from(conversations)
      .leftJoin(users, 
        or(
          and(eq(conversations.participant1Id, userId), eq(users.id, conversations.participant2Id)),
          and(eq(conversations.participant2Id, userId), eq(users.id, conversations.participant1Id))
        )
      )
      .where(or(eq(conversations.participant1Id, userId), eq(conversations.participant2Id, userId)))
      .orderBy(desc(conversations.lastMessageAt));

    // For each conversation, get the last message
    // This is N+1 but acceptable for MVP scale
    const results = [];
    for (const row of rows) {
      if (!row.users) continue;
      const [lastMsg] = await db.select()
        .from(messages)
        .where(eq(messages.conversationId, row.conversations.id))
        .orderBy(desc(messages.createdAt))
        .limit(1);
      
      results.push({
        ...row.conversations,
        otherUser: row.users,
        lastMessage: lastMsg
      });
    }
    
    return results;
  }

  async getConversation(id: number): Promise<(Conversation & { messages: Message[] }) | undefined> {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) return undefined;

    const msgs = await db.select().from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(sql`${messages.createdAt} ASC`);
      
    return { ...conv, messages: msgs };
  }

  async createConversation(conv: { type: string; participant1Id: number; participant2Id: number; contentId?: number; applicationId?: number }): Promise<Conversation> {
    const [created] = await db.insert(conversations).values({
      ...conv,
      type: conv.type as any
    }).returning();
    return created;
  }

  async createMessage(msg: { conversationId: number; senderId: number; text: string; isSystem?: boolean }): Promise<Message> {
    const [created] = await db.insert(messages).values(msg).returning();
    
    // Update last message at
    await db.update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, msg.conversationId));
      
    return created;
  }
}

export const storage = new DatabaseStorage();

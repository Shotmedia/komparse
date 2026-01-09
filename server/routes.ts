import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, crypto } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { contentStatus } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  setupAuth(app);

  // === Profiles ===
  app.put(api.profiles.updateTalent.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== 'talent') return res.sendStatus(401);
    
    const input = api.profiles.updateTalent.input.parse(req.body);
    const profile = await storage.updateTalentProfile(req.user.id, input);
    res.json(profile);
  });

  app.put(api.profiles.updateClient.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== 'client') return res.sendStatus(401);
    
    const input = api.profiles.updateClient.input.parse(req.body);
    const profile = await storage.updateClientProfile(req.user.id, input);
    res.json(profile);
  });

  // === Contents (Listings & Posts) ===
  app.get(api.contents.list.path, async (req, res) => {
    const filters = req.query as any;
    // Staff can see all, others only see approved
    const status = (req.user?.role === 'staff') ? (filters.status || undefined) : 'approved';
    
    const contents = await storage.getContents({ 
      ...filters, 
      status 
    });
    res.json(contents);
  });

  app.get(api.contents.get.path, async (req, res) => {
    const content = await storage.getContent(Number(req.params.id));
    if (!content) return res.sendStatus(404);
    
    // Privacy check: only approved or owner or staff
    if (content.status !== 'approved' && content.ownerId !== req.user?.id && req.user?.role !== 'staff') {
      return res.sendStatus(403);
    }
    
    res.json(content);
  });

  app.post(api.contents.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const input = api.contents.create.input.parse(req.body);
    
    // Role check
    if (input.type === 'listing' && req.user.role !== 'client') return res.status(403).send("Only clients can create listings");
    if (input.type === 'talent_post' && req.user.role !== 'talent') return res.status(403).send("Only talents can create posts");

    const content = await storage.createContent({
      ...input,
      ownerId: req.user.id
    });
    res.status(201).json(content);
  });

  app.patch(api.contents.moderate.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== 'staff') return res.sendStatus(403);
    
    const { status, reviewNote } = req.body;
    const content = await storage.updateContentStatus(Number(req.params.id), status, reviewNote);
    res.json(content);
  });

  // === Applications ===
  app.post(api.applications.create.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== 'talent') return res.sendStatus(403);
    
    const input = api.applications.create.input.parse(req.body);
    
    // Check if listing exists and is open
    const listing = await storage.getContent(input.listingId);
    if (!listing || listing.status !== 'approved' || listing.type !== 'listing') {
      return res.status(404).send("Listing not found or unavailable");
    }

    // Create Application
    const application = await storage.createApplication({
      listingId: input.listingId,
      talentId: req.user.id,
      message: input.message || undefined
    });

    // Automatically create conversation
    const conversation = await storage.createConversation({
      type: 'application',
      participant1Id: req.user.id, // Talent
      participant2Id: listing.ownerId, // Client
      contentId: listing.id,
      applicationId: application.id
    });

    // Send initial system message
    await storage.createMessage({
      conversationId: conversation.id,
      senderId: req.user.id, // Sent by talent effectively
      text: `Bewerbung gesendet: ${input.message || "Keine Nachricht"}`,
      isSystem: true
    });

    res.status(201).json(application);
  });

  app.get(api.applications.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    // If client, show applications for their listings
    // If talent, show their own applications
    // Simplified for MVP: Clients see all received, Talent see all sent
    
    // TODO: Filter based on role properly
    // For now, let's just implement listing applications for client
    if (req.user.role === 'client') {
        // This endpoint needs refinement in shared/routes to support query params or separate routes
        // For MVP, returning empty or todo
        return res.json([]); 
    } else {
        const apps = await storage.getApplicationsByTalent(req.user.id);
        res.json(apps);
    }
  });

  // === Conversations ===
  app.get(api.conversations.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const conversations = await storage.getConversations(req.user.id);
    res.json(conversations);
  });

  app.get(api.conversations.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const conv = await storage.getConversation(Number(req.params.id));
    
    if (!conv) return res.sendStatus(404);
    if (conv.participant1Id !== req.user.id && conv.participant2Id !== req.user.id && req.user.role !== 'staff') {
      return res.sendStatus(403);
    }
    
    res.json(conv);
  });

  app.post(api.conversations.createMessage.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { text } = req.body;
    
    const conv = await storage.getConversation(Number(req.params.id));
    if (!conv) return res.sendStatus(404);
     if (conv.participant1Id !== req.user.id && conv.participant2Id !== req.user.id && req.user.role !== 'staff') {
      return res.sendStatus(403);
    }

    const msg = await storage.createMessage({
      conversationId: conv.id,
      senderId: req.user.id,
      text
    });
    
    res.status(201).json(msg);
  });

  return httpServer;
}

// Seeding function (to be called from index.ts if needed, or we can add a route)
export async function seed() {
  // Clear existing users to ensure fresh seed with correct hashes
  // Note: This is only for debugging/MVP setup
  console.log("Seeding database...");
  
  // Try to find if staff exists, if so, we might not need to re-seed, 
  // but since login fails, let's force re-seed if it's the first run with new logic
  const existingStaff = await storage.getUserByEmail("staff@komparse.app");
  if (existingStaff) {
    console.log("Staff already exists, skipping seed.");
    return;
  }
  
  // 1. Create Staff
  const staffPassword = "password";
  const staffHash = await crypto.hash(staffPassword);
  const staff = await storage.createUser({
    email: "staff@komparse.app",
    password: staffHash,
    role: "staff",
    firstName: "Admin",
    lastName: "User"
  });

  // 2. Create Client
  const clientPassword = "password";
  const clientHash = await crypto.hash(clientPassword);
  const client = await storage.createUser({
    email: "produzent@film.de",
    password: clientHash,
    role: "client",
    firstName: "Hans",
    lastName: "Film"
  });
  await storage.updateClientProfile(client.id, {
    companyName: "Berlin Film GmbH",
    city: "Berlin",
    description: "Wir machen die besten Filme in Berlin."
  });

  // 3. Create Talent
  const talentPassword = "password";
  const talentHash = await crypto.hash(talentPassword);
  const talent = await storage.createUser({
    email: "talent@schauspiel.de",
    password: talentHash,
    role: "talent",
    firstName: "Maria",
    lastName: "Müller"
  });
  await storage.updateTalentProfile(talent.id, {
    city: "Berlin",
    age: 25,
    bio: "Erfahrene Komparsin und Kleindarstellerin."
  });


  // 4. Create Listing
  const listing = await storage.createContent({
    type: "listing",
    ownerId: client.id,
    title: "Komparsen für Café-Szene",
    body: "Wir suchen 10 Komparsen für eine Café-Szene in Berlin Mitte. Drehzeit ca. 4 Stunden.",
    city: "Berlin",
    category: "komparse",
    isPaid: true,
    compensationText: "120€ pauschal",
    status: "approved"
  });

  // 5. Create Talent Post
  await storage.createContent({
    type: "talent_post",
    ownerId: talent.id,
    title: "Komparsin aus Berlin verfügbar",
    body: "Hallo, ich bin Maria und habe Zeit für kurzfristige Einsätze!",
    city: "Berlin",
    status: "approved"
  });

  console.log("Seeding complete!");
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScreenplaySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Screenplay API routes
  
  // Get all screenplays for a user
  app.get("/api/screenplays", async (req, res) => {
    try {
      // For now, return all screenplays (in real app, filter by user)
      const screenplays = await storage.getScreenplaysByAuthor("demo-user");
      res.json(screenplays);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch screenplays" });
    }
  });

  // Get a specific screenplay
  app.get("/api/screenplays/:id", async (req, res) => {
    try {
      const screenplay = await storage.getScreenplay(req.params.id);
      if (!screenplay) {
        return res.status(404).json({ error: "Screenplay not found" });
      }
      res.json(screenplay);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch screenplay" });
    }
  });

  // Create a new screenplay
  app.post("/api/screenplays", async (req, res) => {
    try {
      const validatedData = insertScreenplaySchema.parse({
        ...req.body,
        authorId: "demo-user" // For now, use demo user
      });
      
      const screenplay = await storage.createScreenplay(validatedData);
      res.status(201).json(screenplay);
    } catch (error) {
      res.status(400).json({ error: "Invalid screenplay data" });
    }
  });

  // Update a screenplay
  app.put("/api/screenplays/:id", async (req, res) => {
    try {
      const updates = insertScreenplaySchema.partial().parse(req.body);
      const screenplay = await storage.updateScreenplay(req.params.id, updates);
      
      if (!screenplay) {
        return res.status(404).json({ error: "Screenplay not found" });
      }
      
      res.json(screenplay);
    } catch (error) {
      res.status(400).json({ error: "Invalid update data" });
    }
  });

  // Delete a screenplay
  app.delete("/api/screenplays/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteScreenplay(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Screenplay not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete screenplay" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

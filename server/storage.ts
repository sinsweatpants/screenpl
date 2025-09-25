import { type User, type InsertUser, type Screenplay, type InsertScreenplay } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getScreenplay(id: string): Promise<Screenplay | undefined>;
  getScreenplaysByAuthor(authorId: string): Promise<Screenplay[]>;
  createScreenplay(screenplay: InsertScreenplay): Promise<Screenplay>;
  updateScreenplay(id: string, updates: Partial<InsertScreenplay>): Promise<Screenplay | undefined>;
  deleteScreenplay(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private screenplays: Map<string, Screenplay>;

  constructor() {
    this.users = new Map();
    this.screenplays = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getScreenplay(id: string): Promise<Screenplay | undefined> {
    return this.screenplays.get(id);
  }

  async getScreenplaysByAuthor(authorId: string): Promise<Screenplay[]> {
    return Array.from(this.screenplays.values()).filter(
      (screenplay) => screenplay.authorId === authorId,
    );
  }

  async createScreenplay(insertScreenplay: InsertScreenplay): Promise<Screenplay> {
    const id = randomUUID();
    const now = new Date();
    const screenplay: Screenplay = { 
      ...insertScreenplay, 
      id, 
      authorId: insertScreenplay.authorId || null,
      createdAt: now,
      updatedAt: now
    };
    this.screenplays.set(id, screenplay);
    return screenplay;
  }

  async updateScreenplay(id: string, updates: Partial<InsertScreenplay>): Promise<Screenplay | undefined> {
    const existing = this.screenplays.get(id);
    if (!existing) return undefined;
    
    const updated: Screenplay = {
      ...existing,
      ...updates,
      updatedAt: new Date()
    };
    this.screenplays.set(id, updated);
    return updated;
  }

  async deleteScreenplay(id: string): Promise<boolean> {
    return this.screenplays.delete(id);
  }
}

export const storage = new MemStorage();

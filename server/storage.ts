import { db } from "./db";
import { flights, type InsertFlight, type UpdateFlightStatusRequest, type Flight } from "@shared/schema";
import { eq, asc } from "drizzle-orm";

export interface IStorage {
  getFlights(): Promise<Flight[]>;
  createFlight(flight: InsertFlight): Promise<Flight>;
  updateFlightStatus(id: number, status: string): Promise<Flight | undefined>;
  deleteFlight(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getFlights(): Promise<Flight[]> {
    return await db.select().from(flights).orderBy(asc(flights.departureTime));
  }

  async createFlight(insertFlight: InsertFlight): Promise<Flight> {
    const [flight] = await db.insert(flights).values(insertFlight).returning();
    return flight;
  }

  async updateFlightStatus(id: number, status: string): Promise<Flight | undefined> {
    const [updated] = await db
      .update(flights)
      .set({ status })
      .where(eq(flights.id, id))
      .returning();
    return updated;
  }

  async deleteFlight(id: number): Promise<void> {
    await db.delete(flights).where(eq(flights.id, id));
  }
}

export const storage = new DatabaseStorage();

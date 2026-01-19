import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.flights.list.path, async (req, res) => {
    const flights = await storage.getFlights();
    res.json(flights);
  });

  app.post(api.flights.create.path, async (req, res) => {
    try {
      const input = api.flights.create.input.parse(req.body);
      const flight = await storage.createFlight(input);
      res.status(201).json(flight);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.flights.updateStatus.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

      const input = api.flights.updateStatus.input.parse(req.body);
      const updated = await storage.updateFlightStatus(id, input.status);
      
      if (!updated) {
        return res.status(404).json({ message: "Flight not found" });
      }
      
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.flights.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    await storage.deleteFlight(id);
    res.status(204).send();
  });

  // Seed data
  const existing = await storage.getFlights();
  if (existing.length === 0) {
    console.log("Seeding database...");
    const now = new Date();
    
    await storage.createFlight({
      pilotName: "John Doe",
      pilotPhone: "555-0123",
      aircraftReg: "N12345",
      flightType: "Local",
      soulsOnBoard: 2,
      departureTime: new Date(now.getTime() + 1000 * 60 * 60), // In 1 hour
      arrivalTime: new Date(now.getTime() + 1000 * 60 * 60 * 2), // In 2 hours
      status: "Scheduled"
    });

    await storage.createFlight({
      pilotName: "Jane Smith",
      pilotPhone: "555-0456",
      aircraftReg: "N67890",
      flightType: "Training",
      soulsOnBoard: 1,
      departureTime: new Date(now.getTime() - 1000 * 60 * 30), // 30 mins ago
      arrivalTime: new Date(now.getTime() + 1000 * 60 * 30), // In 30 mins
      status: "In Flight"
    });

    // Overdue flight
    await storage.createFlight({
      pilotName: "Bob Wilson",
      pilotPhone: "555-0789",
      aircraftReg: "N11223",
      flightType: "Cross Country",
      soulsOnBoard: 3,
      departureTime: new Date(now.getTime() - 1000 * 60 * 120), // 2 hours ago
      arrivalTime: new Date(now.getTime() - 1000 * 60 * 15), // 15 mins ago (Overdue!)
      status: "In Flight"
    });
  }

  return httpServer;
}

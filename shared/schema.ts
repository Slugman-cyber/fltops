import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const flights = pgTable("flights", {
  id: serial("id").primaryKey(),
  pilotName: text("pilot_name").notNull(),
  pilotPhone: text("pilot_phone").notNull(),
  aircraftReg: text("aircraft_reg").notNull(), // Tail Number
  flightType: text("flight_type").notNull(), // Local, Cross Country, Training
  soulsOnBoard: integer("souls_on_board").notNull(),
  departureTime: timestamp("departure_time").notNull(), // ETD
  arrivalTime: timestamp("arrival_time").notNull(), // ETA
  destination: text("destination").notNull().default("Wickenby"),
  status: text("status").notNull().default("Scheduled"), // Scheduled, In Flight, Arrived, Cancelled
});

export const insertFlightSchema = createInsertSchema(flights, {
  departureTime: z.string().transform((str) => new Date(str)),
  arrivalTime: z.string().transform((str) => new Date(str)),
}).omit({ id: true });

export type Flight = typeof flights.$inferSelect;
export type InsertFlight = z.infer<typeof insertFlightSchema>;

export type CreateFlightRequest = InsertFlight;
export type UpdateFlightStatusRequest = { status: string };

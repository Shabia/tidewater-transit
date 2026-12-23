import type { TicketType } from "@/data/sample";
import { findJourneys, type Journey } from "./find-journeys";
import { NOW } from "./time";

export type TicketOption = { type: TicketType; price: number; covers: string; ends: string; lines: string[] };

/** What someone is buying. `journey` is set when they came from a journey they'd chosen. */
export type Purchase = { from: string; to: string; type: TicketType; journey: Journey | null };

export const joinLines = (lines: readonly string[]) => lines.join(" and ");
export const formatPrice = (pounds: number) => `£${pounds.toFixed(2)}`;

/** The tickets on sale for a trip, or none if the stops are the same. */
export function ticketOptions({ from, to, journey }: Omit<Purchase, "type">): TicketOption[] {
  const priced = journey ?? findJourneys(from, to, NOW)[0];
  if (from === to || !priced) return [];

  const lines = priced.legs.map((leg) => leg.line);
  const stopCount = priced.legs.reduce((sum, leg) => sum + leg.stopCount, 0);
  const on = joinLines(lines);
  return [
    { type: "Single", price: 2.4 + 0.2 * stopCount, covers: `Valid for one journey on ${on}`, ends: "Ends after one journey", lines },
    { type: "Day ticket", price: 7.2, covers: `Valid all day on ${on}`, ends: "Ends at midnight on the day you activate it", lines },
    { type: "Monthly pass", price: 84 * lines.length, covers: `Valid for one month on ${on}`, ends: "Renews in one month", lines },
  ];
}

export const chosenOption = (purchase: Purchase) =>
  ticketOptions(purchase).find((option) => option.type === purchase.type);

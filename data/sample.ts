/** Sample person, trips and tickets. Everything here is made up. */

export type SavedTrip = { id: number; name: string; from: string; to: string };
export type RecentTrip = { from: string; to: string };

export const person = { firstName: "Sam", name: "Sam Taylor", email: "sam@example.com" } as const;

export const savedTrips: SavedTrip[] = [
  { id: 1, name: "Home to work", from: "Northquay", to: "Harbour Central" },
  { id: 2, name: "School run", from: "Northquay", to: "Fenwick Park" },
];

export const recentTrips: RecentTrip[] = [{ from: "Harbour Central", to: "University" }];

export type TicketType = "Single" | "Day ticket" | "Monthly pass";
export type Ticket = {
  id: number;
  type: TicketType;
  route: string;
  lines: string[];
  ends: string;
  /** Singles and day tickets start inactive. */
  active: boolean;
};

export const tickets: Ticket[] = [
  { id: 1, type: "Monthly pass", route: "Coast Line", lines: ["Coast Line"], ends: "Renews in 12 days", active: true },
];

export const paymentCard = "Card ending 4242";

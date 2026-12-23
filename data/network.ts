/**
 * The sample network. Everything here is made up.
 *
 * Journey finding reads `lines` only. The Network status page reads
 * `networkStatus` only. Keep them apart: the current app never connects the two.
 */

export type Mode = "rail" | "bus";

export type Line = {
  name: string;
  mode: Mode;
  /** Stops in order. Services run both ways. */
  stops: readonly string[];
  /** Minutes between each stop and the next, so one fewer than `stops`. */
  minutesBetweenStops: readonly number[];
  /** Minutes between services. */
  everyMinutes: number;
  /** Minutes after 05:00 that the first service starts. */
  firstServiceOffset: number;
};

export type LineStatus = {
  name: string;
  mode: Mode;
  /** Left out when there is a good service. */
  issue?: string;
};

export const lines: readonly Line[] = [
  {
    name: "Coast Line",
    mode: "rail",
    stops: ["Northquay", "Fenwick Park", "Eastgate", "Harbour Central", "Saltmarsh", "Cliff End"],
    minutesBetweenStops: [6, 5, 7, 8, 6],
    everyMinutes: 15,
    firstServiceOffset: 2,
  },
  {
    name: "Valley Line",
    mode: "rail",
    stops: ["Millbrook", "Stonebridge", "University", "Harbour Central", "Riverside"],
    minutesBetweenStops: [7, 5, 6, 4],
    everyMinutes: 20,
    firstServiceOffset: 5,
  },
  {
    name: "Bus 12",
    mode: "bus",
    stops: ["Fenwick Park", "University", "Stonebridge"],
    minutesBetweenStops: [11, 9],
    everyMinutes: 12,
    firstServiceOffset: 3,
  },
  {
    name: "Bus 40",
    mode: "bus",
    stops: ["Saltmarsh", "Riverside", "Harbour Central", "Eastgate"],
    minutesBetweenStops: [9, 8, 9],
    everyMinutes: 15,
    firstServiceOffset: 7,
  },
];

export const stops: readonly string[] = [...new Set(lines.flatMap((line) => line.stops))].sort();

/** Every line and route, in alphabetical order with bus numbers in number order. */
export const networkStatus: readonly LineStatus[] = [
  { name: "Airport Line", mode: "rail" },
  { name: "Bus 3", mode: "bus", issue: "Diversion. Roadworks." },
  { name: "Bus 7", mode: "bus" },
  { name: "Bus 12", mode: "bus" },
  { name: "Bus 18", mode: "bus" },
  { name: "Bus 21", mode: "bus", issue: "Some journeys cancelled. Staff shortage." },
  { name: "Bus 33", mode: "bus" },
  { name: "Bus 40", mode: "bus" },
  { name: "Bus 52", mode: "bus" },
  { name: "Coast Line", mode: "rail", issue: "Delays. Signal failure." },
  { name: "Hill Line", mode: "rail" },
  { name: "Night bus N3", mode: "bus" },
  { name: "Night bus N8", mode: "bus" },
  { name: "Valley Line", mode: "rail" },
];

export const lineMode = (name: string): Mode => lines.find((line) => line.name === name)?.mode ?? "rail";

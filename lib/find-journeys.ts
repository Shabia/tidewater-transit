import { lines, type Line } from "@/data/network";

export type Leg = {
  line: string;
  from: string;
  to: string;
  departs: number;
  arrives: number;
  stopCount: number;
};

export type Journey = {
  from: string;
  to: string;
  departs: number;
  arrives: number;
  legs: Leg[];
};

const FIRST_SERVICE = 5 * 60;
const LAST_DEPARTURE = 23 * 60 + 55;
const MINUTES_TO_CHANGE = 4;
const MINUTES_TO_TURN_ROUND = 4;
const DEPARTURES_PER_ROUTE = 4;
const MAX_JOURNEYS = 6;

const total = (minutes: readonly number[]) => minutes.reduce((sum, value) => sum + value, 0);

/** The next service on one line from one stop to another, or null if there are no more that day. */
function nextLeg(line: Line, from: string, to: string, after: number): Leg | null {
  const start = line.stops.indexOf(from);
  const end = line.stops.indexOf(to);
  const minutesToReachStart =
    end > start
      ? total(line.minutesBetweenStops.slice(0, start))
      : total(line.minutesBetweenStops.slice(start)) + MINUTES_TO_TURN_ROUND;

  const first = FIRST_SERVICE + line.firstServiceOffset + minutesToReachStart;
  const missed = Math.max(0, Math.ceil((after - first) / line.everyMinutes));
  const departs = first + missed * line.everyMinutes;
  if (departs > LAST_DEPARTURE) return null;

  const minutes = total(line.minutesBetweenStops.slice(Math.min(start, end), Math.max(start, end)));
  return { line: line.name, from, to, departs, arrives: departs + minutes, stopCount: Math.abs(end - start) };
}

/** The next few departures on one route, where `plan` returns the legs of the first one after a time. */
function upcoming(from: string, to: string, after: number, plan: (after: number) => Leg[] | null): Journey[] {
  const journeys: Journey[] = [];
  let time = after;
  while (journeys.length < DEPARTURES_PER_ROUTE) {
    const legs = plan(time);
    if (!legs) break;
    journeys.push({ from, to, departs: legs[0].departs, arrives: legs[legs.length - 1].arrives, legs });
    time = legs[0].departs + 1;
  }
  return journeys;
}

/** True when `other` leaves no earlier and arrives no later than `journey`, and beats it on one of them. */
const isBetter = (other: Journey, journey: Journey) =>
  other.departs >= journey.departs &&
  other.arrives <= journey.arrives &&
  (other.departs > journey.departs || other.arrives < journey.arrives);

const hasSameTimes = (a: Journey, b: Journey) => a.departs === b.departs && a.arrives === b.arrives;

/**
 * Up to six journeys leaving at or after a time, earliest first.
 * Looks for direct journeys and journeys with one change, and drops any that another journey beats.
 */
export function findJourneys(from: string, to: string, after: number): Journey[] {
  if (from === to) return [];
  const found: Journey[] = [];

  for (const first of lines) {
    if (!first.stops.includes(from)) continue;

    if (first.stops.includes(to)) {
      const direct = upcoming(from, to, after, (time) => {
        const leg = nextLeg(first, from, to, time);
        return leg && [leg];
      });
      found.push(...direct);
      continue;
    }

    for (const second of lines) {
      if (second === first || !second.stops.includes(to) || second.stops.includes(from)) continue;
      for (const change of first.stops) {
        if (change === from || !second.stops.includes(change)) continue;
        const withChange = upcoming(from, to, after, (time) => {
          const leg1 = nextLeg(first, from, change, time);
          const leg2 = leg1 && nextLeg(second, change, to, leg1.arrives + MINUTES_TO_CHANGE);
          return leg1 && leg2 && [leg1, leg2];
        });
        found.push(...withChange);
      }
    }
  }

  return found
    .filter(
      (journey, index) =>
        !found.some((other) => isBetter(other, journey)) &&
        !found.slice(0, index).some((other) => hasSameTimes(other, journey)),
    )
    .sort((a, b) => a.departs - b.departs)
    .slice(0, MAX_JOURNEYS);
}

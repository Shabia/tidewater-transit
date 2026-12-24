import {
  OWN_TRAIN,
  type AffectedTrip,
  type DisruptionRecord,
  type OtherJourney,
  type Phase,
  type Situation,
  type TicketAnswer,
  type Update,
} from "@/data/disruptions";
import { networkStatus, type LineStatus } from "@/data/network";
import type { RecentTrip, SavedTrip, Ticket } from "@/data/sample";
import { isSameTrip, routeName, type Trip } from "./app-state";
import { first, sortBy } from "./order";
import type { NotificationSettings, TravelNeeds } from "./settings";

const MAX_JOURNEYS = 3;
const ALERT_WITHIN = 60;
const WORTH_ANOTHER_ALERT = 10;

/** A trip a disruption affects, with what's happening to it now. */
export type DisruptedTrip = Pick<AffectedTrip, "id" | "from" | "to" | "train"> & {
  name: string;
  /** Which of their lists it's in. It can be both. */
  saved: boolean;
  recent: boolean;
  update: Update;
  /** The end time they were first told, once it has changed. */
  firstEnd: number | null;
  over: boolean;
};

/** A disruption affects a trip on one of its lines, between two of its stops. */
export const affects = ({ lines, stops }: DisruptionRecord, { line, from, to }: Trip & { line: string }) =>
  lines.includes(line) && stops.includes(from) && stops.includes(to);

type FindOptions = { situation: Situation; phase: Phase; savedTrips: readonly SavedTrip[]; recentTrips: readonly RecentTrip[] };

/** Every trip a disruption affects, whether or not it's in one of the person's lists. */
export function findAffectedTrips({ situation, phase, savedTrips, recentTrips }: FindOptions): DisruptedTrip[] {
  return situation.trips.flatMap(({ id, from, to, train, updates }) => {
    const update = updates[phase] ?? updates.start;
    const savedTrip = savedTrips.find((trip) => isSameTrip(trip, { from, to }));
    const recent = recentTrips.some((trip) => isSameTrip(trip, { from, to }));
    if (!affects(update.record, { line: train.line, from, to })) return [];
    const name = savedTrip?.name ?? routeName({ from, to });
    const firstEnd = phase === "changed" ? updates.start.record.endsAround : null;
    return [{ id, from, to, train, name, saved: Boolean(savedTrip), recent, update, firstEnd, over: phase === "ended" }];
  });
}

/** The person's own trips that a disruption affects. Each is listed once, even if it's both saved and recent. */
export const findDisruptedTrips = (options: FindOptions) => findAffectedTrips(options).filter(({ saved, recent }) => saved || recent);

/** What happens if they stay on their own train. */
export function stayOnTrain({ train, update: { notInRecord } }: DisruptedTrip) {
  return {
    departs: notInRecord.newDeparture,
    arrives: train.arrives + notInRecord.minutesLate,
    minutesLate: notInRecord.minutesLate,
    ticket: train.ticket,
    stepFree: notInRecord.stepFree[OWN_TRAIN] ?? false,
  };
}

/** How much sooner their own train gets there than what they switched to, once it's running again. Nothing if it doesn't. */
export function minutesSooner(trip: DisruptedTrip, { arrives }: Pick<OtherJourney, "arrives">) {
  const minutes = arrives - stayOnTrain(trip).arrives;
  return trip.over && minutes > 0 ? minutes : null;
}

/** Stands in for asking the ticketing system, which also knows about tickets bought since. */
const askTicketingSystem = (trip: DisruptedTrip, { service, ticket }: OtherJourney, tickets: readonly Ticket[]): TicketAnswer => {
  const bought = tickets.some(({ route, lines }) => route === routeName(trip) && lines.includes(service));
  return bought ? { valid: true } : ticket;
};

/** What someone switched to, and what was happening when they did. `paid` is whether they bought a ticket to switch. */
export type Switch = { journeyId: string; phase: Phase; paid: boolean };

/** Another journey, with what only this trip and this person's tickets can say about it. */
export const describeJourney = (trip: DisruptedTrip, journey: OtherJourney, tickets: readonly Ticket[]) => {
  const ticket = askTicketingSystem(trip, journey, tickets);
  return {
    ...journey,
    ticket,
    /** Covered by a ticket they've bought for it. */
    bought: ticket.valid && !journey.ticket.valid,
    minutesLate: journey.arrives - trip.train.arrives,
    stepFree: trip.update.notInRecord.stepFree[journey.id] ?? false,
  };
};
export type DescribedJourney = ReturnType<typeof describeJourney>;

export type JourneyLabel = "Usual route" | "Arrives first";
export type OfferedJourney = DescribedJourney & { label: JourneyLabel | null };

type OfferOptions = { clock: number; tickets: readonly Ticket[]; needs: TravelNeeds; showAll?: boolean };

/**
 * The journeys to offer instead of the late train, best first. `total` is how many there are
 * before hiding any that aren't step free, and `filtered` is whether that setting is being used.
 */
export function offerJourneys(trip: DisruptedTrip, { clock, tickets, needs, showAll = false }: OfferOptions) {
  const lateArrival = stayOnTrain(trip).arrives;
  const filtered = needs.stepFree && !showAll;

  const possible = trip.update.otherJourneys
    .filter(({ departs, arrives }) => departs >= clock && arrives <= lateArrival)
    .map((journey) => describeJourney(trip, journey, tickets));

  // Tickets always come first, whatever someone's travel needs are.
  const best = (journeys: typeof possible) =>
    sortBy(
      journeys,
      first(({ ticket }) => ticket.valid),
      first(({ onUsualLine }) => onUsualLine, needs.usualLine),
      ({ changes }) => (needs.fewerChanges ? changes : 0),
      ({ arrives }) => arrives,
    ).slice(0, MAX_JOURNEYS);

  const listed = best(filtered ? possible.filter(({ stepFree }) => stepFree) : possible);
  const soonest = Math.min(...listed.map(({ arrives }) => arrives));
  const arrivesFirst = listed.find(({ arrives }) => arrives === soonest);
  const label = (journey: OtherJourney): JourneyLabel | null => {
    if (listed.length === 1) return null;
    if (journey === arrivesFirst) return "Arrives first";
    return journey.replacement ? "Usual route" : null;
  };

  const shown: OfferedJourney[] = listed.map((journey) => ({ ...journey, label: label(journey) }));
  return { shown, total: best(possible).length, filtered };
}

export type AlertPlaces = { home: boolean; inApp: boolean; badge: boolean; lockScreen: boolean };

/** Where to tell someone about one of their trips. Home doesn't wait, but everything else waits until the train is an hour away. */
export function whereToAlert(
  { saved, recent, train }: Pick<DisruptedTrip, "saved" | "recent" | "train">,
  settings: NotificationSettings["disruptions"],
  clock: number,
): AlertPlaces {
  const wanted = settings.all || (saved && settings.saved) || (recent && settings.recent);
  const on = settings.how !== "off" && wanted;
  const soon = on && train.departs - clock <= ALERT_WITHIN;
  return { home: on, inApp: soon, badge: soon && settings.badge, lockScreen: soon && settings.how === "push" && settings.lockScreen };
}

/** Smaller changes to the end time only show in the app. */
export const isWorthAnotherAlert = (oldEnd: number, newEnd: number) => Math.abs(newEnd - oldEnd) >= WORTH_ANOTHER_ALERT;

/** Every line and route, with what's wrong with it in this situation. */
export function listRoutes({ trips, otherRoutesAffected }: Situation, phase: Phase): LineStatus[] {
  const disrupted = new Map(
    phase === "ended" ? [] : trips.flatMap(({ updates }) => updates.start.record.lines.map((line) => [line, updates.start.record.reason])),
  );
  return networkStatus.map(({ name, mode, issue }) => {
    const reason = disrupted.get(name);
    if (reason) return { name, mode, issue: `Delays. ${reason}.` };
    // The current app always lists Coast Line as delayed. Here that depends on the situation.
    return issue && otherRoutesAffected && mode === "bus" ? { name, mode, issue } : { name, mode };
  });
}

export type RouteSummary = { text: string; level: "none" | "others" | "yours" };

/** The line under Network status on Home. */
export function summariseRoutes(routes: readonly LineStatus[], trips: readonly DisruptedTrip[]): RouteSummary {
  const affected = routes.filter(({ issue }) => issue).length;
  if (affected === 0) return { text: "All lines and routes", level: "none" };
  const yours = new Set(trips.filter(({ over }) => !over).map(({ train }) => train.line)).size;
  const text = `${affected} of ${routes.length} routes affected`;
  return yours === 0 ? { text, level: "others" } : { text: `${text}, ${yours} yours`, level: "yours" };
}

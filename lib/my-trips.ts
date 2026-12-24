import { findSituation } from "@/data/disruptions";
import { currentScreen } from "./app-state";
import { clockFor } from "./demo";
import {
  describeJourney,
  findAffectedTrips,
  minutesSooner,
  offerJourneys,
  whereToAlert,
  type AlertPlaces,
  type DescribedJourney,
  type DisruptedTrip,
  type OfferedJourney,
} from "./disruptions";
import type { ProposedState } from "./proposed-state";

export type SwitchedJourney = DescribedJourney & { paid: boolean };

/** What's happening to one trip now, for this person. */
export type TripNow = DisruptedTrip & {
  /** Where they want to be told about it. */
  places: AlertPlaces;
  hasOtherWays: boolean;
  /** What they're doing instead today, if they've switched. */
  switched: SwitchedJourney | null;
  /** How much sooner their own train would get them there, if they switched and it's running again. */
  sooner: number | null;
};

const affectedTrips = (state: ProposedState, phase = state.demo.phase) =>
  findAffectedTrips({ ...state, situation: findSituation(state.demo.situation), phase });

/** The journey as it was when they switched, whatever has happened to the disruption since. */
function findSwitched(state: ProposedState, tripId: string): SwitchedJourney | null {
  const choice = state.switches[tripId];
  const trip = choice && affectedTrips(state, choice.phase).find(({ id }) => id === tripId);
  const journey = trip && trip.update.otherJourneys.find(({ id }) => id === choice.journeyId);
  return journey ? { ...describeJourney(trip, journey, state.tickets), paid: choice.paid } : null;
}

function offers(state: ProposedState, trip: DisruptedTrip, showAll = false) {
  return offerJourneys(trip, { clock: clockFor(state.demo), tickets: state.tickets, needs: state.settings.needs, showAll });
}

function describe(state: ProposedState, trip: DisruptedTrip): TripNow {
  const switched = findSwitched(state, trip.id);
  return {
    ...trip,
    places: whereToAlert(trip, state.settings.notifications.disruptions, clockFor(state.demo)),
    hasOtherWays: offers(state, trip).total > 0,
    switched,
    sooner: switched && minutesSooner(trip, switched),
  };
}

/** The person's own trips that are affected. */
export const myTrips = (state: ProposedState): TripNow[] =>
  affectedTrips(state)
    .filter(({ saved, recent }) => saved || recent)
    .map((trip) => describe(state, trip));

/** A trip as it was before anything changed. */
export function tripAtStart(state: ProposedState, tripId: string): TripNow | null {
  const trip = affectedTrips(state, "start").find(({ id }) => id === tripId);
  return trip ? describe(state, trip) : null;
}

/** One affected trip, even if they've since deleted it from their lists. */
export function findTrip(state: ProposedState, tripId: string): TripNow | null {
  const trip = affectedTrips(state).find(({ id }) => id === tripId);
  return trip ? describe(state, trip) : null;
}

/** The trips Home says are late. */
export const homeAlerts = (state: ProposedState) => myTrips(state).filter(({ over, places, switched }) => !over && !switched && places.home);

export type SwitchedTrip = TripNow & { switched: SwitchedJourney };
const isSwitched = (trip: TripNow): trip is SwitchedTrip => trip.switched !== null;

/** The trips they've switched today, even if they've since deleted them or turned alerts off. */
export const journeysToday = (state: ProposedState) =>
  affectedTrips(state)
    .map((trip) => describe(state, trip))
    .filter(isSwitched);

/** One of the journeys on offer for a trip, whether or not it's showing. */
export function findOffer(state: ProposedState, tripId: string, journeyId: string) {
  const trip = findTrip(state, tripId);
  const journey = trip && offers(state, trip, true).shown.find(({ id }) => id === journeyId);
  return journey ? { trip, journey } : null;
}

/** The other journeys to offer for a trip, with what's been chosen on its page. */
export function waysFor(state: ProposedState, tripId: string) {
  const trip = affectedTrips(state).find(({ id }) => id === tripId);
  if (!trip) return { shown: [], total: 0, filtered: false };
  const page = state.stacks.plan.find((screen) => screen.name === "disruption" && screen.tripId === tripId);
  return offers(state, trip, page?.name === "disruption" && page.showAll);
}

/** The journey picked on the disruption page that's open, if it's one that's showing. */
export function pickedJourney(state: ProposedState): OfferedJourney | null {
  const screen = currentScreen(state);
  if (screen.name !== "disruption") return null;
  return waysFor(state, screen.tripId).shown.find(({ id }) => id === screen.picked) ?? null;
}

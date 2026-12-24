import { findSituation } from "@/data/disruptions";
import { currentScreen } from "./app-state";
import { findAffectedTrips, offerJourneys, whereToAlert, type AlertPlaces, type DisruptedTrip, type OfferedJourney } from "./disruptions";
import { clockFor, type ProposedState } from "./proposed-state";

/** What's happening to one trip now, for this person. */
export type TripNow = DisruptedTrip & {
  /** Where they want to be told about it. */
  places: AlertPlaces;
  hasOtherWays: boolean;
};

const affectedTrips = (state: ProposedState) =>
  findAffectedTrips({ situation: findSituation(state.demo.situation), phase: state.demo.phase, ...state });

function offers(state: ProposedState, trip: DisruptedTrip, showAll = false) {
  return offerJourneys(trip, { clock: clockFor(state.demo), tickets: state.tickets, needs: state.settings.needs, showAll });
}

const describe = (state: ProposedState, trip: DisruptedTrip): TripNow => ({
  ...trip,
  places: whereToAlert(trip, state.settings.notifications.disruptions, clockFor(state.demo)),
  hasOtherWays: offers(state, trip).total > 0,
});

/** The person's own trips that are affected. */
export const myTrips = (state: ProposedState): TripNow[] =>
  affectedTrips(state)
    .filter(({ saved, recent }) => saved || recent)
    .map((trip) => describe(state, trip));

/** One affected trip, even if they've since deleted it from their lists. */
export function findTrip(state: ProposedState, tripId: string): TripNow | null {
  const trip = affectedTrips(state).find(({ id }) => id === tripId);
  return trip ? describe(state, trip) : null;
}

/** The trips Home says are late. */
export const homeAlerts = (state: ProposedState) => myTrips(state).filter(({ over, places }) => !over && places.home);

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

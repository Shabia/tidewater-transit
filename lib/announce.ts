import { currentScreen } from "./app-state";
import { findTrip, homeAlerts, myTrips, type TripNow } from "./my-trips";
import type { ProposedAction, ProposedState } from "./proposed-state";
import * as words from "./words";

/** What Home's alert says, for reading out. */
function alertWords(state: ProposedState) {
  const alerts = homeAlerts(state);
  if (alerts.length !== 1) return alerts.length > 1 ? words.tripsDisrupted(alerts.length) : null;
  return `${words.lateTitle(alerts[0])}. ${words.reason(alerts[0])}`;
}

/** Whether to read out news about a trip: they've asked to be told, or they're looking at it. */
function isTold(state: ProposedState, { id, places }: TripNow) {
  const screen = currentScreen(state);
  return places.home || ("tripId" in screen && screen.tripId === id);
}

function newsAbout(trip: TripNow): string | null {
  if (!trip.over) return trip.switched ? null : `${words.lateTitle(trip)}. ${words.cause(trip)}. ${words.nowEnds(trip)}`;
  if (!trip.switched) return words.tripRunningAgain(trip);
  return trip.sooner === null ? null : `${words.trainRunningAgain(trip)}. ${words.arriveSooner(trip)}`;
}

function wordsFor(action: ProposedAction, after: ProposedState): string | null {
  switch (action.type) {
    case "setSituation":
      return alertWords(after);
    case "changeEndTime":
    case "endDisruption": {
      const news = myTrips(after).filter((trip) => isTold(after, trip)).flatMap((trip) => newsAbout(trip) ?? []);
      return news.length > 0 ? news.join(". ") : null;
    }
    case "switchJourney":
    case "payAndSwitch": {
      const screen = currentScreen(after);
      const trip = screen.name === "yourJourney" && findTrip(after, screen.tripId);
      return trip && trip.switched ? words.switchedTo(trip.switched) : null;
    }
    case "switchBack": {
      const trip = findTrip(after, action.tripId);
      return trip && words.switchedBack(trip);
    }
    default:
      return null;
  }
}

/**
 * Adds something to read out when a change isn't one the person made by moving to another screen.
 * Anything else they do clears it, so a screen reader can't find old news on the page.
 */
export function announce(before: ProposedState, action: ProposedAction, after: ProposedState): ProposedState {
  if (after === before) return after;
  const text = wordsFor(action, after);
  return { ...after, say: text ? { text } : null };
}

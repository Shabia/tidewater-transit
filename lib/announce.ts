import { currentScreen } from "./app-state";
import { findTrip, homeAlerts } from "./my-trips";
import type { ProposedAction, ProposedState } from "./proposed-state";
import * as words from "./words";

/** What Home's alert says, for reading out. */
function alertWords(state: ProposedState) {
  const alerts = homeAlerts(state);
  if (alerts.length !== 1) return alerts.length > 1 ? words.tripsDisrupted(alerts.length) : null;
  return `${words.lateTitle(alerts[0])}. ${words.reason(alerts[0])}`;
}

function wordsFor(action: ProposedAction, after: ProposedState): string | null {
  switch (action.type) {
    case "setSituation":
      return alertWords(after);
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

/** Adds something to read out when a change isn't one the person made by moving to another screen. */
export function announce(before: ProposedState, action: ProposedAction, after: ProposedState): ProposedState {
  if (after === before) return after;
  const text = wordsFor(action, after);
  return text ? { ...after, say: { text } } : after;
}

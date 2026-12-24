import { currentScreen, type Screen } from "./app-state";
import { clockFor } from "./demo";
import { myTrips, tripAtStart, type TripNow } from "./my-trips";
import type { ProposedState } from "./proposed-state";
import { isWorthAnotherAlert } from "./disruptions";
import * as words from "./words";

/** Where someone is told about their trips, other than on Home. */

const isLate = ({ over, switched }: TripNow) => !over && !switched;
const updatedAt = ({ update }: TripNow) => update.notInRecord.updatedAt;
const newestFirst = (trips: TripNow[]) => trips.toSorted((a, b) => updatedAt(b) - updatedAt(a));

export type LockScreenAlert = { tripId: string; good: boolean; title: string; lines: readonly string[]; sentAt: number };

const lateAlert = (trip: TripNow): LockScreenAlert => ({
  tripId: trip.id,
  good: false,
  title: words.lateTitle(trip),
  lines: [trip.firstEnd === null ? words.reason(trip) : words.nowEndsNot(trip, trip.firstEnd), trip.hasOtherWays ? "Tap for other ways" : words.NO_OTHER_WAY],
  sentAt: updatedAt(trip),
});

const goodAlert = (trip: TripNow, title: string, lines: readonly string[]): LockScreenAlert => ({
  tripId: trip.id,
  good: true,
  title,
  lines,
  sentAt: updatedAt(trip),
});

/** A small change to the end time isn't worth another alert, so the lock screen still shows the first one. */
export const tripToldAbout = (trip: TripNow, atStart: TripNow) =>
  trip.firstEnd !== null && isWorthAnotherAlert(trip.firstEnd, trip.update.record.endsAround) ? trip : atStart;

function lockScreenAlert(state: ProposedState, trip: TripNow): LockScreenAlert | null {
  if (!trip.places.lockScreen) return null;
  if (isLate(trip)) return lateAlert(tripToldAbout(trip, tripAtStart(state, trip.id) ?? trip));
  if (!trip.over) return null;
  if (!trip.switched) return goodAlert(trip, words.tripRunningAgain(trip), [words.nowLeaves(trip), words.originalArrival(trip)]);
  return trip.sooner === null ? null : goodAlert(trip, words.trainRunningAgain(trip), [words.arriveSooner(trip)]);
}

/** Newest first. */
export const lockScreenAlerts = (state: ProposedState): LockScreenAlert[] =>
  newestFirst(myTrips(state)).flatMap((trip) => lockScreenAlert(state, trip) ?? []);

/** The number on the app's icon. */
export const badgeCount = (state: ProposedState) => myTrips(state).filter((trip) => trip.places.badge && isLate(trip)).length;

/** The time on the lock screen and the phone's home screen, which is when the newest alert arrived. */
export function phoneClock(state: ProposedState) {
  const badged = myTrips(state).filter((trip) => isLate(trip) && trip.places.badge);
  const sent = [...lockScreenAlerts(state).map(({ sentAt }) => sentAt), ...badged.map(updatedAt)];
  return sent.length > 0 ? Math.max(...sent) : clockFor(state.demo);
}

/** These already show the disruption, or are the wrong time to interrupt. */
const quietPages: readonly Screen["name"][] = ["home", "disruption", "yourJourney", "checkAndPay", "pay"];

/** The one alert to show at the top of the page that's open. */
export function inAppAlert(state: ProposedState): TripNow | null {
  if (quietPages.includes(currentScreen(state).name)) return null;
  const trips = myTrips(state).filter((trip) => trip.places.inApp && isLate(trip) && !state.closedAlerts.includes(trip.id));
  return newestFirst(trips)[0] ?? null;
}

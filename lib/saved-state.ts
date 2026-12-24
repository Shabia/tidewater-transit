import { stops } from "@/data/network";
import { homeTabIds, initialState, notificationSettings, tabIds, type AppState, type Screen } from "./app-state";

/*
 * Whatever is in the browser could be from an older version, or damaged. Anything the app
 * couldn't show is ignored, so it opens with the sample data instead of not opening at all.
 */

type Fields = Record<string, unknown>;
type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);
const isText: Check = (value) => typeof value === "string";
const isNumber: Check = (value) => typeof value === "number";
const isYesOrNo: Check = (value) => typeof value === "boolean";
const isStop: Check = (value) => stops.includes(value as string);
const oneOf = (options: readonly unknown[]): Check => (value) => options.includes(value);
const listOf = (check: Check): Check => (value) => Array.isArray(value) && value.every(check);
const has = (checks: Record<string, Check>): Check => (value) =>
  isObject(value) && Object.entries(checks).every(([field, check]) => check(value[field]));

const trip = { from: isStop, to: isStop };
const isDay = oneOf(["Today", "Tomorrow"]);
const isTicketType = oneOf(["Single", "Day ticket", "Monthly pass"]);
const isLeg = has({ ...trip, line: isText, departs: isNumber, arrives: isNumber, stopCount: isNumber });
const isJourney = has({
  ...trip,
  departs: isNumber,
  arrives: isNumber,
  legs: (value) => listOf(isLeg)(value) && (value as unknown[]).length > 0,
});
const purchase = { ...trip, type: isTicketType, journey: (value: unknown) => value === null || isJourney(value) };

/** What each screen needs before it can open. */
const screenFields: Record<Screen["name"], Record<string, Check>> = {
  home: {},
  plan: {},
  tickets: {},
  account: {},
  results: { ...trip, day: isDay, time: isNumber },
  details: { journey: isJourney, day: isDay },
  buy: purchase,
  pay: purchase,
  ticket: { id: isNumber },
  savedTrips: {},
  personalDetails: {},
  notifications: {},
  paymentCard: {},
  help: {},
  networkStatus: {},
};

const isScreen: Check = (value) =>
  isObject(value) &&
  Object.hasOwn(screenFields, value.name as string) &&
  has(screenFields[value.name as Screen["name"]])(value);

const isStackFor = (tab: string): Check => (value) =>
  listOf(isScreen)(value) && (value as Screen[])[0]?.name === tab;

const isState = has({
  tab: oneOf(tabIds),
  stacks: has(Object.fromEntries(tabIds.map((tab) => [tab, isStackFor(tab)]))),
  savedTrips: listOf(has({ ...trip, id: isNumber, name: isText })),
  recentTrips: listOf(has(trip)),
  tickets: listOf(
    has({ id: isNumber, type: isTicketType, route: isText, lines: listOf(isText), ends: isText, active: isYesOrNo }),
  ),
  notifications: oneOf(notificationSettings),
  planForm: has({ ...trip, day: isDay, time: isText }),
});

/** The state in a saved copy, or null if the app couldn't open with it. */
export function readSavedState(saved: string | null): AppState | null {
  if (!saved) return null;
  let state: unknown;
  try {
    state = JSON.parse(saved);
  } catch {
    return null;
  }
  if (!isState(state)) return null;
  const { homeTab } = state as AppState;
  return { ...(state as AppState), homeTab: homeTabIds.includes(homeTab) ? homeTab : initialState.homeTab };
}

// Change the number when the sample data changes, so everyone starts with the new data.
const STORAGE_KEY = "tidewater-current-app-3";

export function loadState(): AppState | null {
  try {
    return readSavedState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveState(state: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked or full. The app still works, it just won't remember.
  }
}

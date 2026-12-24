import { stops } from "@/data/network";
import { phases, situationIds } from "@/data/disruptions";
import { homeTabIds, initialState, notificationSettings, tabIds, type AppState, type Screen } from "./app-state";
import { versions, type Version } from "./prototype";
import { hasNextStep, lockStyles, phoneViews } from "./demo";
import { findOffer, findTrip } from "./my-trips";
import { initialProposed, type ProposedState } from "./proposed-state";
import { initialNotifications, needIds, waysToTell } from "./settings";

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
  results: { ...trip, day: isDay, time: isNumber, showAll: (value) => value === undefined || isYesOrNo(value) },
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
  travelNeeds: {},
  disruption: { tripId: isText, from: oneOf(tabIds), picked: (value) => value === null || isText(value), showAll: isYesOrNo },
  yourJourney: { tripId: isText },
  checkAndPay: { tripId: isText, journeyId: isText },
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

const isDemo = has({
  situation: oneOf(situationIds),
  phase: oneOf(phases),
  view: oneOf(phoneViews),
  lockStyle: oneOf(lockStyles),
});

/** One panel of notification settings: how to be told, and tick boxes for everything else. */
const isPanel = (panel: object) =>
  has(Object.fromEntries(Object.keys(panel).map((field) => [field, field === "how" ? oneOf(waysToTell) : isYesOrNo])));

const isSettings = has({
  notifications: has({ disruptions: isPanel(initialNotifications.disruptions), general: isPanel(initialNotifications.general) }),
  needs: has(Object.fromEntries(needIds.map((id) => [id, isYesOrNo]))),
});

const isSwitches: Check = (value) =>
  isObject(value) && Object.values(value).every(has({ journeyId: isText, phase: oneOf(phases), paid: isYesOrNo }));

/** Whether a page about a trip still has something to show. */
function canOpen(state: ProposedState, screen: Screen) {
  switch (screen.name) {
    case "disruption":
      return findTrip(state, screen.tripId) !== null;
    case "yourJourney":
      return Boolean(findTrip(state, screen.tripId)?.switched);
    case "checkAndPay":
      return findOffer(state, screen.tripId, screen.journeyId) !== null;
    default:
      return true;
  }
}

function parse(saved: string | null): unknown {
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

/** The state in a saved copy, or null if the app couldn't open with it. */
export function readSavedState(saved: string | null): AppState | null {
  const state = parse(saved);
  if (!isState(state)) return null;
  const { homeTab } = state as AppState;
  return { ...(state as AppState), homeTab: homeTabIds.includes(homeTab) ? homeTab : initialState.homeTab };
}

/** The same for the proposed update, which also has the demo controls and its own settings. */
export function readProposedState(saved: string | null): ProposedState | null {
  const app = readSavedState(saved);
  if (!app) return null;
  const state: ProposedState = { ...(app as ProposedState), say: null };
  const { demo, settings, switches, closedAlerts } = state;
  if (!isDemo(demo) || !isSettings(settings) || !isSwitches(switches) || !listOf(isText)(closedAlerts)) return null;
  if (demo.phase !== initialProposed.demo.phase && !hasNextStep(demo)) return null;
  if (!Object.keys(switches).every((tripId) => findTrip(state, tripId)?.switched)) return null;
  return Object.values(state.stacks).flat().every((screen) => canOpen(state, screen)) ? state : null;
}

// Change a number when the sample data changes, so everyone starts with the new data.
const APP_KEYS: Record<Version, string> = { current: "tidewater-current-app-3", proposed: "tidewater-proposed-app-3" };
const VERSION_KEY = "tidewater-version";

/** Storage can be blocked or full. The app still works without it, it just won't remember. */
function attempt<Result>(action: () => Result): Result | null {
  try {
    return action();
  } catch {
    return null;
  }
}

const load = <State>(version: Version, read: (saved: string | null) => State) =>
  attempt(() => read(window.localStorage.getItem(APP_KEYS[version])));
export const loadCurrent = () => load("current", readSavedState);
export const loadProposed = () => load("proposed", readProposedState);
export const saveApp = (version: Version, state: AppState) =>
  attempt(() => window.localStorage.setItem(APP_KEYS[version], JSON.stringify(state)));

/** Which version is showing lasts through a reload, but a new visit starts on the proposed update. */
export const loadVersion = () => attempt(() => versions.find((version) => version === window.sessionStorage.getItem(VERSION_KEY)));
export const saveVersion = (version: Version) => attempt(() => window.sessionStorage.setItem(VERSION_KEY, version));

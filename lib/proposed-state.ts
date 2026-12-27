import { findSituation, valleyDayTicket, type SituationId } from "@/data/disruptions";
import type { Ticket } from "@/data/sample";
import {
  currentScreen,
  currentStack,
  initialState,
  moveTo,
  nextId,
  reducer,
  routeName,
  setStack,
  type Action,
  type AppState,
  type Screen,
} from "./app-state";
import { hasNextStep, type Demo, type LockStyle, type PhoneView } from "./demo";
import type { Switch } from "./disruptions";
import { findOffer, findTrip, pickedJourney } from "./my-trips";
import { initialSettings, type NeedId, type NotificationField, type Panel, type Settings, type WayToTell } from "./settings";
import { singleFor } from "./tickets";
import { formatTime } from "./time";

/** The app's own state, plus what only the proposed update has. */
export type ProposedState = AppState & {
  demo: Demo;
  settings: Settings;
  /** What they've switched to today, by trip. The saved trips themselves never change. */
  switches: Record<string, Switch>;
  /** Trips whose alert inside the app has been closed. It doesn't come back for the same disruption. */
  closedAlerts: string[];
  /** Something to read out without moving focus. Each new object is read, even if its words are the same. */
  say: { text: string } | null;
};

/** Things only the proposed update can do. */
type OwnAction =
  | { type: "setSituation"; situation: SituationId }
  | { type: "changeEndTime" }
  | { type: "endDisruption" }
  | { type: "setView"; view: PhoneView }
  | { type: "setLockStyle"; style: LockStyle }
  /** Opens the page about one of the trips that's disrupted. */
  | { type: "openTrip"; tripId: string }
  | { type: "pickJourney"; journeyId: string }
  | { type: "showAllJourneys" }
  /** Switches to the journey that's picked, or opens Check and pay if it needs a ticket. */
  | { type: "switchJourney" }
  | { type: "payAndSwitch" }
  | { type: "switchBack"; tripId: string }
  | { type: "setWayToTell"; panel: Panel; how: WayToTell }
  | { type: "tickNotification"; panel: Panel; field: NotificationField; on: boolean }
  | { type: "setNeed"; id: NeedId; on: boolean }
  /** Closes the alert inside the app. */
  | { type: "closeAlert"; tripId: string }
  /** Taps an alert on the lock screen. */
  | { type: "openAlert"; tripId: string }
  /** Taps the app's icon on the phone's home screen. */
  | { type: "openApp" };
export type ProposedAction = Action | OwnAction;

const ownActions: Record<OwnAction["type"], true> = {
  setSituation: true,
  changeEndTime: true,
  endDisruption: true,
  setView: true,
  setLockStyle: true,
  openTrip: true,
  pickJourney: true,
  showAllJourneys: true,
  switchJourney: true,
  payAndSwitch: true,
  switchBack: true,
  setWayToTell: true,
  tickNotification: true,
  setNeed: true,
  closeAlert: true,
  openAlert: true,
  openApp: true,
};
/** Whether the current version can do this too. */
export const isAppAction = (action: ProposedAction): action is Action => !Object.hasOwn(ownActions, action.type);

export const initialProposed: ProposedState = {
  ...initialState,
  demo: { situation: "one", phase: "start", view: "app", lockStyle: "iphone" },
  settings: initialSettings,
  switches: {},
  closedAlerts: [],
  say: null,
};

const ticketsFor = (situation: SituationId) => {
  const usesValleyLine = findSituation(situation).trips.some(({ train }) => train.line === "Valley Line");
  return usesValleyLine ? [...initialState.tickets, { ...valleyDayTicket, id: initialState.tickets.length + 1 }] : initialState.tickets;
};

const tripPages: readonly Screen["name"][] = ["disruption", "yourJourney", "checkAndPay"];

/** Every tab as it was before they opened a page about a disrupted trip. */
function withoutTripPages({ stacks }: ProposedState): AppState["stacks"] {
  const rest = (stack: Screen[]) => stack.filter(({ name }) => !tripPages.includes(name));
  return { home: rest(stacks.home), plan: rest(stacks.plan), tickets: rest(stacks.tickets), account: rest(stacks.account) };
}

/** Opens a page about a trip, on top of whatever was in Plan. */
function openInPlan(state: ProposedState, page: Screen): ProposedState {
  const stacks = withoutTripPages(state);
  return moveTo({ ...state, tab: "plan", stacks: { ...stacks, plan: [...stacks.plan, page] } }, "top");
}

/** Changes the page that's open. */
const editScreen = (state: ProposedState, edited: Screen): ProposedState => ({
  ...state,
  stacks: setStack(state, state.tab, [...currentStack(state).slice(0, -1), edited]),
});

/** Showing all journeys only lasts while they're on the page. */
function withStepFreeOnly(state: ProposedState): ProposedState {
  const screen = currentScreen(state);
  return "showAll" in screen && screen.showAll ? editScreen(state, { ...screen, showAll: false }) : state;
}

/** Shows another part of the phone. Anything already read out isn't read again when the app comes back. */
const showPhone = (state: ProposedState, view: PhoneView): ProposedState => ({ ...state, demo: { ...state.demo, view }, say: null });

/** Opens the app at Home, from outside it. */
const openHome = (state: ProposedState): ProposedState =>
  moveTo({ ...showPhone(state, "app"), tab: "home", stacks: setStack(state, "home", initialState.stacks.home) }, "top");

/** Opens the page about a trip: what they've switched to, or the disruption. */
function openTrip(state: ProposedState, tripId: string): ProposedState {
  const trip = findTrip(state, tripId);
  if (!trip) return state;
  return openInPlan(
    state,
    trip.switched ? { name: "yourJourney", tripId } : { name: "disruption", tripId, from: state.tab, picked: null, showAll: false },
  );
}

const switchTo = (state: ProposedState, tripId: string, journeyId: string, paid: boolean) =>
  openInPlan(
    { ...state, switches: { ...state.switches, [tripId]: { journeyId, phase: state.demo.phase, paid } } },
    { name: "yourJourney", tripId },
  );

function goBack(state: ProposedState): ProposedState | null {
  const screen = currentScreen(state);
  const stack = currentStack(state).slice(0, -1);
  switch (screen.name) {
    case "disruption":
      if (screen.from === "plan") return null;
      return moveTo({ ...state, tab: screen.from, stacks: setStack(state, "plan", stack) }, "remembered");

    case "yourJourney":
      return moveTo({ ...state, tab: "home", stacks: setStack(state, "plan", stack) }, "remembered");

    case "checkAndPay": {
      const { tripId, journeyId } = screen;
      const { plan } = state.stacks;
      const isOpen = plan.some((page) => page.name === "disruption" && page.tripId === tripId);
      const page: Screen = { name: "disruption", tripId, from: "home", picked: journeyId, showAll: false };
      return moveTo({ ...state, tab: "plan", stacks: { ...state.stacks, tickets: stack, plan: isOpen ? plan : [...plan, page] } }, "remembered");
    }

    default:
      return null;
  }
}

/** Whether the journey they're about to pay for still leaves and arrives when it did. */
function isSameOffer(before: ProposedState, after: ProposedState): boolean {
  const page = before.stacks.tickets.find((screen) => screen.name === "checkAndPay");
  if (page?.name !== "checkAndPay") return true;
  const [old, now] = [before, after].map((state) => findOffer(state, page.tripId, page.journeyId)?.journey);
  return old?.departs === now?.departs && old?.arrives === now?.arrives;
}

/** Nobody should buy a ticket to switch once their own train is running again, or for a journey that has changed. */
function closeCheckAndPay(state: ProposedState): ProposedState {
  if (currentScreen(state).name === "checkAndPay") return goBack(state) ?? state;
  return { ...state, stacks: setStack(state, "tickets", state.stacks.tickets.filter(({ name }) => name !== "checkAndPay")) };
}

export function proposedReducer(state: ProposedState, action: ProposedAction): ProposedState {
  const { demo, settings, switches, closedAlerts, say } = state;
  /** What only the proposed update has, unchanged. */
  const own = { demo, settings, switches, closedAlerts, say };
  switch (action.type) {
    case "setSituation": {
      const { situation } = action;
      const start = reducer(state, { type: "reset" });
      return {
        ...start,
        planForm: { ...start.planForm, time: formatTime(findSituation(situation).clock) },
        notifications: state.notifications,
        tickets: ticketsFor(situation),
        demo: { ...initialProposed.demo, situation },
        settings,
        switches: {},
        closedAlerts: [],
        say: null,
      };
    }

    case "changeEndTime": {
      if (!hasNextStep(demo) || demo.phase !== "start") return state;
      const changed: ProposedState = { ...state, demo: { ...demo, phase: "changed" } };
      return isSameOffer(state, changed) ? changed : closeCheckAndPay(changed);
    }

    case "endDisruption":
      return hasNextStep(demo) && demo.phase !== "ended" ? closeCheckAndPay({ ...state, demo: { ...demo, phase: "ended" } }) : state;

    case "setView":
      return showPhone(state, action.view);

    case "setLockStyle":
      return { ...state, demo: { ...demo, lockStyle: action.style } };

    case "openTrip":
      return openTrip(state, action.tripId);

    case "pickJourney": {
      const screen = currentScreen(state);
      return screen.name === "disruption" ? editScreen(state, { ...screen, picked: action.journeyId }) : state;
    }

    case "showAllJourneys": {
      const screen = currentScreen(state);
      if (screen.name !== "disruption" && screen.name !== "results") return state;
      // The button goes, so focus moves to the title instead of being lost.
      return moveTo(editScreen(state, { ...screen, showAll: true }), "stay");
    }

    case "switchJourney": {
      const screen = currentScreen(state);
      const journey = pickedJourney(state);
      if (screen.name !== "disruption" || !journey) return state;
      const { tripId } = screen;
      if (journey.ticket.valid) return switchTo(state, tripId, journey.id, false);
      const tickets: Screen[] = [...withoutTripPages(state).tickets, { name: "checkAndPay", tripId, journeyId: journey.id }];
      return moveTo({ ...state, tab: "tickets", stacks: setStack(state, "tickets", tickets) }, "top");
    }

    case "payAndSwitch": {
      const screen = currentScreen(state);
      if (screen.name !== "checkAndPay") return state;
      const { tripId, journeyId } = screen;
      const offer = findOffer(state, tripId, journeyId);
      if (!offer || offer.journey.ticket.valid) return state;
      const { type, lines, ends } = singleFor(offer.journey.service, offer.journey.ticket.price);
      const ticket: Ticket = { id: nextId(state.tickets), type, route: routeName(offer.trip), lines, ends, active: false };
      return switchTo({ ...state, tickets: [ticket, ...state.tickets] }, tripId, journeyId, true);
    }

    case "switchBack": {
      const { [action.tripId]: switched, ...others } = switches;
      if (!switched) return state;
      return moveTo({ ...state, tab: "home", stacks: { ...withoutTripPages(state), home: initialState.stacks.home }, switches: others }, "top");
    }

    case "back":
      return goBack(state) ?? { ...reducer(state, action), ...own };

    case "selectTab":
      return { ...reducer(withStepFreeOnly(state), action), ...own };

    case "setWayToTell": {
      const { panel, how } = action;
      const notifications = { ...settings.notifications, [panel]: { ...settings.notifications[panel], how } };
      return { ...state, settings: { ...settings, notifications } };
    }

    case "tickNotification": {
      const { panel, field, on } = action;
      if (!Object.hasOwn(settings.notifications[panel], field)) return state;
      const notifications = { ...settings.notifications, [panel]: { ...settings.notifications[panel], [field]: on } };
      return { ...state, settings: { ...settings, notifications } };
    }

    case "closeAlert":
      // The button goes, so focus moves to the title instead of being lost.
      return moveTo({ ...state, closedAlerts: [...closedAlerts, action.tripId] }, "stay");

    case "openAlert": {
      const home = openHome(state);
      const trip = findTrip(state, action.tripId);
      // Once it's over there's nothing to choose, unless they switched.
      return trip?.over && !trip.switched ? home : openTrip(home, action.tripId);
    }

    case "openApp":
      return openHome(state);

    case "setNeed":
      return { ...state, settings: { ...settings, needs: { ...settings.needs, [action.id]: action.on } } };

    case "reset":
      return { ...reducer(state, action), demo: initialProposed.demo, settings: initialSettings, switches: {}, closedAlerts: [], say: null };

    default: {
      const next = reducer(state, action);
      return next === state ? state : { ...next, ...own };
    }
  }
}

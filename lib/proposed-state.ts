import { findSituation, phaseClocks, valleyDayTicket, type Phase, type SituationId } from "@/data/disruptions";
import { currentScreen, currentStack, initialState, moveTo, reducer, setStack, type Action, type AppState, type Screen } from "./app-state";
import { initialSettings, type Settings } from "./settings";

export const phoneViews = ["app", "lockScreen", "homeScreen"] as const;
export type PhoneView = (typeof phoneViews)[number];
export const lockStyles = ["iphone", "android"] as const;
export type LockStyle = (typeof lockStyles)[number];

/** What the demo controls have been set to. */
export type Demo = { situation: SituationId; phase: Phase; view: PhoneView; lockStyle: LockStyle };

/** The app's own state, plus what only the proposed update has. */
export type ProposedState = AppState & {
  demo: Demo;
  settings: Settings;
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
  | { type: "showAllJourneys" };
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
};
/** Whether the current version can do this too. */
export const isAppAction = (action: ProposedAction): action is Action => !Object.hasOwn(ownActions, action.type);

export const initialProposed: ProposedState = {
  ...initialState,
  demo: { situation: "one", phase: "start", view: "app", lockStyle: "iphone" },
  settings: initialSettings,
  say: null,
};

/** The only situation where something happens next. */
export const hasNextStep = ({ situation }: Demo) => situation === "one";
export const hasTwoTrips = ({ situation }: Demo) => findSituation(situation).trips.length > 1;

export const clockFor = ({ situation, phase }: Demo) => phaseClocks[phase] ?? findSituation(situation).clock;

const ticketsFor = (situation: SituationId) => {
  const usesValleyLine = findSituation(situation).trips.some(({ train }) => train.line === "Valley Line");
  return usesValleyLine ? [...initialState.tickets, { ...valleyDayTicket, id: initialState.tickets.length + 1 }] : initialState.tickets;
};

type DisruptionScreen = Extract<Screen, { name: "disruption" }>;
const isTripPage = ({ name }: Screen) => name === "disruption";

/** Changes the disruption page that's open in the Plan tab. */
function editDisruption(state: ProposedState, changes: Partial<DisruptionScreen>): ProposedState {
  const edit = (screen: Screen) => (screen.name === "disruption" ? { ...screen, ...changes } : screen);
  return { ...state, stacks: setStack(state, "plan", state.stacks.plan.map(edit)) };
}

export function proposedReducer(state: ProposedState, action: ProposedAction): ProposedState {
  const { demo, settings, say } = state;
  switch (action.type) {
    case "setSituation": {
      const { situation } = action;
      return {
        ...reducer(state, { type: "reset" }),
        notifications: state.notifications,
        tickets: ticketsFor(situation),
        demo: { ...initialProposed.demo, situation },
        settings,
        say: null,
      };
    }

    case "changeEndTime":
      return hasNextStep(demo) && demo.phase === "start" ? { ...state, demo: { ...demo, phase: "changed" } } : state;

    case "endDisruption":
      return hasNextStep(demo) && demo.phase !== "ended" ? { ...state, demo: { ...demo, phase: "ended" } } : state;

    case "setView":
      return { ...state, demo: { ...demo, view: action.view } };

    case "setLockStyle":
      return { ...state, demo: { ...demo, lockStyle: action.style } };

    case "openTrip": {
      const { tripId } = action;
      if (!findSituation(demo.situation).trips.some(({ id }) => id === tripId)) return state;
      const page: Screen = { name: "disruption", tripId, from: state.tab, picked: null, showAll: false };
      const plan = [...state.stacks.plan.filter((screen) => !isTripPage(screen)), page];
      return moveTo({ ...state, tab: "plan", stacks: setStack(state, "plan", plan) }, "top");
    }

    case "pickJourney":
      return editDisruption(state, { picked: action.journeyId });

    case "showAllJourneys":
      // The button goes, so focus moves to the title instead of being lost.
      return moveTo(editDisruption(state, { showAll: true }), "stay");

    case "back": {
      const screen = currentScreen(state);
      if (screen.name !== "disruption" || screen.from === "plan") return { ...reducer(state, action), demo, settings, say };
      return moveTo({ ...state, tab: screen.from, stacks: setStack(state, "plan", currentStack(state).slice(0, -1)) }, "remembered");
    }

    case "selectTab":
      // Showing all journeys only lasts while they're on the page.
      return { ...reducer(editDisruption(state, { showAll: false }), action), demo, settings, say };

    case "reset":
      return { ...reducer(state, action), demo: initialProposed.demo, settings: initialSettings, say: null };

    default: {
      const next = reducer(state, action);
      return next === state ? state : { ...next, demo, settings, say };
    }
  }
}

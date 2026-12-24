import { findSituation, phaseClocks, valleyDayTicket, type Phase, type SituationId } from "@/data/disruptions";
import { initialState, reducer, type Action, type AppState } from "./app-state";
import { initialSettings, type Settings } from "./settings";

export const phoneViews = ["app", "lockScreen", "homeScreen"] as const;
export type PhoneView = (typeof phoneViews)[number];
export const lockStyles = ["iphone", "android"] as const;
export type LockStyle = (typeof lockStyles)[number];

/** What the demo controls have been set to. */
export type Demo = { situation: SituationId; phase: Phase; view: PhoneView; lockStyle: LockStyle };

/** The app's own state, plus what only the proposed update has. */
export type ProposedState = AppState & { demo: Demo; settings: Settings };

/** Things only the proposed update can do. */
type OwnAction =
  | { type: "setSituation"; situation: SituationId }
  | { type: "changeEndTime" }
  | { type: "endDisruption" }
  | { type: "setView"; view: PhoneView }
  | { type: "setLockStyle"; style: LockStyle };
export type ProposedAction = Action | OwnAction;

const ownActions: Record<OwnAction["type"], true> = {
  setSituation: true,
  changeEndTime: true,
  endDisruption: true,
  setView: true,
  setLockStyle: true,
};
/** Whether the current version can do this too. */
export const isAppAction = (action: ProposedAction): action is Action => !Object.hasOwn(ownActions, action.type);

export const initialProposed: ProposedState = {
  ...initialState,
  demo: { situation: "one", phase: "start", view: "app", lockStyle: "iphone" },
  settings: initialSettings,
};

/** The only situation where something happens next. */
export const hasNextStep = ({ situation }: Demo) => situation === "one";
export const hasTwoTrips = ({ situation }: Demo) => findSituation(situation).trips.length > 1;

export const clockFor = ({ situation, phase }: Demo) => phaseClocks[phase] ?? findSituation(situation).clock;

const ticketsFor = (situation: SituationId) => {
  const usesValleyLine = findSituation(situation).trips.some(({ train }) => train.line === "Valley Line");
  return usesValleyLine ? [...initialState.tickets, { ...valleyDayTicket, id: initialState.tickets.length + 1 }] : initialState.tickets;
};

export function proposedReducer(state: ProposedState, action: ProposedAction): ProposedState {
  const { demo, settings } = state;
  switch (action.type) {
    case "setSituation": {
      const { situation } = action;
      return {
        ...reducer(state, { type: "reset" }),
        notifications: state.notifications,
        tickets: ticketsFor(situation),
        demo: { ...initialProposed.demo, situation },
        settings,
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

    case "reset":
      return { ...reducer(state, action), demo: initialProposed.demo, settings: initialSettings };

    default: {
      const next = reducer(state, action);
      return next === state ? state : { ...next, demo, settings };
    }
  }
}

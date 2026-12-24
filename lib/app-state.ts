import {
  recentTrips,
  savedTrips,
  tickets,
  type RecentTrip,
  type SavedTrip,
  type Ticket,
} from "@/data/sample";
import type { Journey } from "./find-journeys";
import { chosenOption, type Purchase } from "./tickets";

export const tabIds = ["home", "plan", "tickets", "account"] as const;
export type TabId = (typeof tabIds)[number];

/** The tabs on Home itself. */
export const homeTabIds = ["saved", "recent"] as const;
export type HomeTabId = (typeof homeTabIds)[number];

export type Day = "Today" | "Tomorrow";
export const notificationSettings = ["push", "inApp", "off"] as const;
export type NotificationSetting = (typeof notificationSettings)[number];

/** `time` is what the time field holds: "07:40", or empty when none is chosen. */
export type PlanForm = { from: string; to: string; day: Day; time: string };

/** Every screen, with whatever it needs to show itself. */
export type Screen =
  | { name: "home" }
  | { name: "plan" }
  | { name: "tickets" }
  | { name: "account" }
  /** `showAll` is only in the proposed update. It ignores the step free setting until they leave the page. */
  | { name: "results"; from: string; to: string; day: Day; time: number; showAll?: boolean }
  | { name: "details"; journey: Journey; day: Day }
  | ({ name: "buy" } & Purchase)
  | ({ name: "pay" } & Purchase)
  | { name: "ticket"; id: number }
  | { name: "savedTrips" }
  | { name: "personalDetails" }
  | { name: "notifications" }
  | { name: "paymentCard" }
  | { name: "help" }
  | { name: "networkStatus" }
  /** Only in the proposed update. */
  | { name: "travelNeeds" }
  /** Only in the proposed update. `from` is the tab it was opened from, so Back can return there. */
  | { name: "disruption"; tripId: string; from: TabId; picked: string | null; showAll: boolean }
  /** What they've switched to. */
  | { name: "yourJourney"; tripId: string }
  /** A ticket for a journey they want to switch to. */
  | { name: "checkAndPay"; tripId: string; journeyId: string };

/** A short confirmation above the tabs. */
export type Notice = {
  text: string;
  undo?: { trip: SavedTrip; index: number };
  /** Stays until it's closed or the person moves on. Others clear themselves. */
  stays?: boolean;
};

export type AppState = {
  tab: TabId;
  /** The screens open in each tab, first level first. Never empty. */
  stacks: Record<TabId, Screen[]>;
  homeTab: HomeTabId;
  savedTrips: SavedTrip[];
  recentTrips: RecentTrip[];
  tickets: Ticket[];
  notifications: NotificationSetting;
  planForm: PlanForm;
  notice: Notice | null;
  /** Counts moves between screens, so the shell knows when to announce one and where to scroll. */
  move: { count: number; to: "top" | "remembered" | "stay" };
};

export type Action =
  | { type: "restore"; state: AppState }
  | { type: "reset" }
  /** `fresh` opens the tab's first screen instead of where the person left off. */
  | { type: "selectTab"; tab: TabId; fresh?: boolean }
  | { type: "selectHomeTab"; tab: HomeTabId }
  | { type: "open"; screen: Screen }
  | { type: "back" }
  | { type: "editPlan"; changes: Partial<PlanForm> }
  | { type: "swapPlan" }
  | { type: "saveTrip"; from: string; to: string }
  | { type: "removeTrip"; from: string; to: string }
  | { type: "undoRemove" }
  | { type: "renameTrip"; id: number; name: string }
  | { type: "editPurchase"; changes: Partial<Purchase> }
  | { type: "pay" }
  | { type: "activateTicket"; id: number }
  | { type: "setNotifications"; setting: NotificationSetting }
  | { type: "closeNotice" };

export const initialState: AppState = {
  tab: "home",
  stacks: {
    home: [{ name: "home" }],
    plan: [{ name: "plan" }],
    tickets: [{ name: "tickets" }],
    account: [{ name: "account" }],
  },
  homeTab: "saved",
  savedTrips,
  recentTrips,
  tickets,
  notifications: "push",
  planForm: { from: "Northquay", to: "Harbour Central", day: "Today", time: "07:40" },
  notice: null,
  move: { count: 0, to: "top" },
};

const MAX_RECENT_TRIPS = 3;

export const currentStack = (state: AppState) => state.stacks[state.tab];
export const currentScreen = (state: AppState) => currentStack(state)[currentStack(state).length - 1];

export type Trip = { from: string; to: string };
export const isSameTrip = (a: Trip, b: Trip) => a.from === b.from && a.to === b.to;
export const findSavedTrip = (state: AppState, trip: Trip) => state.savedTrips.find((saved) => isSameTrip(saved, trip));

export const routeName = ({ from, to }: Trip) => `${from} to ${to}`;
export const nextId = (items: readonly { id: number }[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

export const setStack = <State extends AppState>(state: State, tab: TabId, stack: Screen[]) => ({ ...state.stacks, [tab]: stack });

/** Marks a move to another screen, which also clears any confirmation. */
export const moveTo = <State extends AppState>(state: State, to: AppState["move"]["to"]): State => ({
  ...state,
  notice: null,
  move: { count: state.move.count + 1, to },
});

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "restore":
      return { ...action.state, notice: null, move: initialState.move };

    case "reset":
      return moveTo({ ...initialState, move: state.move }, "top");

    case "selectTab": {
      const toFirst = action.fresh || action.tab === state.tab;
      const stacks = toFirst ? setStack(state, action.tab, [{ name: action.tab }]) : state.stacks;
      return moveTo({ ...state, tab: action.tab, stacks }, toFirst ? "top" : "remembered");
    }

    case "selectHomeTab":
      return { ...state, homeTab: action.tab };

    case "open": {
      const { screen } = action;
      const stacks = setStack(state, state.tab, [...currentStack(state), screen]);
      if (screen.name !== "details") return moveTo({ ...state, stacks }, "top");
      const { from, to } = screen.journey;
      const others = state.recentTrips.filter((trip) => !isSameTrip(trip, { from, to }));
      return moveTo({ ...state, stacks, recentTrips: [{ from, to }, ...others].slice(0, MAX_RECENT_TRIPS) }, "top");
    }

    case "back": {
      const stack = currentStack(state);
      if (stack.length === 1) return state;
      return moveTo({ ...state, stacks: setStack(state, state.tab, stack.slice(0, -1)) }, "remembered");
    }

    case "editPlan":
      return { ...state, planForm: { ...state.planForm, ...action.changes } };

    case "swapPlan": {
      const { from, to } = state.planForm;
      return { ...state, planForm: { ...state.planForm, from: to, to: from }, notice: { text: "From and To swapped" } };
    }

    case "saveTrip": {
      const { from, to } = action;
      if (findSavedTrip(state, { from, to })) return state;
      const trip = { id: nextId(state.savedTrips), name: routeName({ from, to }), from, to };
      return { ...state, savedTrips: [...state.savedTrips, trip], notice: { text: "Trip saved" } };
    }

    case "removeTrip": {
      const index = state.savedTrips.findIndex((trip) => isSameTrip(trip, action));
      if (index === -1) return state;
      return {
        ...state,
        savedTrips: state.savedTrips.filter((_, i) => i !== index),
        notice: { text: "Saved trip removed", undo: { trip: state.savedTrips[index], index }, stays: true },
      };
    }

    case "undoRemove": {
      const undo = state.notice?.undo;
      if (!undo) return state;
      return {
        ...state,
        savedTrips: state.savedTrips.toSpliced(undo.index, 0, undo.trip),
        notice: { text: "Saved trip restored" },
      };
    }

    case "renameTrip": {
      const trip = state.savedTrips.find(({ id }) => id === action.id);
      if (!trip) return state;
      const name = action.name.trim() || routeName(trip);
      if (name === trip.name) return state;
      return {
        ...state,
        savedTrips: state.savedTrips.map((saved) => (saved === trip ? { ...saved, name } : saved)),
        notice: { text: "Name saved" },
      };
    }

    case "editPurchase": {
      const screen = currentScreen(state);
      if (screen.name !== "buy") return state;
      const edited: Screen = { ...screen, ...action.changes };
      return { ...state, stacks: setStack(state, state.tab, [...currentStack(state).slice(0, -1), edited]) };
    }

    case "pay": {
      const screen = currentScreen(state);
      const option = screen.name === "pay" && chosenOption(screen);
      if (!option) return state;
      const ticket: Ticket = {
        id: nextId(state.tickets),
        type: option.type,
        route: routeName(screen),
        lines: option.lines,
        ends: option.ends,
        active: option.type === "Monthly pass",
      };
      // The tab they bought from goes back to before Buy a ticket, so they can't pay twice.
      const before = currentStack(state).filter(({ name }) => name !== "buy" && name !== "pay");
      return {
        ...moveTo(state, "top"),
        tab: "tickets",
        stacks: { ...setStack(state, state.tab, before), tickets: [{ name: "tickets" }, { name: "ticket", id: ticket.id }] },
        tickets: [ticket, ...state.tickets],
        notice: { text: "Ticket bought", stays: true },
      };
    }

    case "activateTicket":
      return {
        ...state,
        tickets: state.tickets.map((ticket) => (ticket.id === action.id ? { ...ticket, active: true } : ticket)),
        notice: { text: "Ticket activated" },
      };

    case "setNotifications":
      return { ...state, notifications: action.setting, notice: { text: "Notification setting saved" } };

    case "closeNotice":
      return { ...state, notice: null };
  }
}

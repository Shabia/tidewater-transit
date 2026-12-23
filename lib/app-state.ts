import { recentTrips, savedTrips, type RecentTrip, type SavedTrip } from "@/data/sample";

export const tabIds = ["home", "plan", "tickets", "account"] as const;
export type TabId = (typeof tabIds)[number];

export type Day = "Today" | "Tomorrow";

/** Every screen, with whatever it needs to show itself. */
export type Screen =
  | { name: TabId }
  | { name: "results"; from: string; to: string; day: Day; time: number }
  | { name: "savedTrips" }
  | { name: "networkStatus" };

export type AppState = {
  tab: TabId;
  /** The screens open in each tab, first level first. Never empty. */
  stacks: Record<TabId, Screen[]>;
  savedTrips: SavedTrip[];
  recentTrips: RecentTrip[];
  /** Counts moves between screens, so the shell knows when to announce one and where to scroll. */
  move: { count: number; to: "top" | "remembered" };
};

export type Action =
  | { type: "restore"; state: AppState }
  | { type: "reset" }
  | { type: "selectTab"; tab: TabId }
  | { type: "open"; screen: Screen }
  | { type: "back" };

export const initialState: AppState = {
  tab: "home",
  stacks: {
    home: [{ name: "home" }],
    plan: [{ name: "plan" }],
    tickets: [{ name: "tickets" }],
    account: [{ name: "account" }],
  },
  savedTrips,
  recentTrips,
  move: { count: 0, to: "top" },
};

export const currentStack = (state: AppState) => state.stacks[state.tab];
export const currentScreen = (state: AppState) => currentStack(state)[currentStack(state).length - 1];

const setStack = (state: AppState, tab: TabId, stack: Screen[]) => ({ ...state.stacks, [tab]: stack });
const moved = (state: AppState, to: AppState["move"]["to"]) => ({ count: state.move.count + 1, to });

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "restore":
      return { ...action.state, move: initialState.move };
    case "reset":
      return { ...initialState, move: moved(state, "top") };
    case "selectTab": {
      const again = action.tab === state.tab;
      return {
        ...state,
        tab: action.tab,
        stacks: again ? setStack(state, action.tab, [{ name: action.tab }]) : state.stacks,
        move: moved(state, again ? "top" : "remembered"),
      };
    }
    case "open":
      return {
        ...state,
        stacks: setStack(state, state.tab, [...currentStack(state), action.screen]),
        move: moved(state, "top"),
      };
    case "back": {
      const stack = currentStack(state);
      if (stack.length === 1) return state;
      return { ...state, stacks: setStack(state, state.tab, stack.slice(0, -1)), move: moved(state, "remembered") };
    }
  }
}

// Change the number when the shape of AppState changes, so old saved copies are ignored.
const STORAGE_KEY = "tidewater-current-app-1";

export function loadState(): AppState | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as AppState) : null;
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

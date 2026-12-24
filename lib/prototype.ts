import { currentScreen, currentStack, initialState, reducer, type Action, type AppState, type Screen } from "./app-state";

/** The app as it is today, and the one with the new design. */
export const versions = ["current", "proposed"] as const;
export type Version = (typeof versions)[number];
export const otherVersion = (version: Version): Version => (version === "current" ? "proposed" : "current");

/** Both apps, each with its own data, and which one is showing. */
export type Prototype = { version: Version; apps: Record<Version, AppState> };

export type PrototypeAction =
  | { type: "load"; prototype: Prototype }
  | { type: "switch"; to: Version }
  /** Something done in the app that's showing. */
  | { type: "app"; action: Action };

export const initialPrototype: Prototype = {
  version: "proposed",
  apps: { current: initialState, proposed: initialState },
};

type HasScreen = (version: Version, name: Screen["name"]) => boolean;

/** Each version has its own tickets, so the same number could be a different one. */
const hasSameTicket = (from: AppState, to: AppState, id: number) => {
  const [a, b] = [from, to].map((app) => app.tickets.find((ticket) => ticket.id === id));
  return a !== undefined && b !== undefined && a.type === b.type && a.route === b.route;
};

/** Opens the screen that's open in `from`, if `to` has it. If not, opens Home. Leaves the data alone. */
function openSameScreen(from: AppState, to: AppState, hasScreen: (name: Screen["name"]) => boolean): AppState {
  const canOpen = (screen: Screen) => hasScreen(screen.name) && (screen.name !== "ticket" || hasSameTicket(from, to, screen.id));
  const settled: AppState = { ...to, notice: null, move: initialState.move };
  const screen = currentScreen(from);
  if (!canOpen(screen)) return { ...settled, tab: "home", stacks: { ...to.stacks, home: initialState.stacks.home } };
  return {
    ...settled,
    tab: from.tab,
    stacks: { ...to.stacks, [from.tab]: currentStack(from).filter(canOpen) },
    homeTab: screen.name === "home" ? from.homeTab : to.homeTab,
  };
}

export const makePrototypeReducer =
  (hasScreen: HasScreen) =>
  (prototype: Prototype, action: PrototypeAction): Prototype => {
    const { version, apps } = prototype;
    switch (action.type) {
      case "load":
        return action.prototype;

      case "switch": {
        const { to } = action;
        if (to === version) return prototype;
        const opened = openSameScreen(apps[version], apps[to], (name) => hasScreen(to, name));
        return { version: to, apps: { ...apps, [to]: opened } };
      }

      case "app":
        return { version, apps: { ...apps, [version]: reducer(apps[version], action.action) } };
    }
  };

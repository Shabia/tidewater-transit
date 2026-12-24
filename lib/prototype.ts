import { currentScreen, currentStack, initialState, reducer, type AppState, type Screen } from "./app-state";
import { announce } from "./announce";
import { initialProposed, isAppAction, proposedReducer, type ProposedAction, type ProposedState } from "./proposed-state";

/** The app as it is today, and the one with the new design. */
export const versions = ["current", "proposed"] as const;
export type Version = (typeof versions)[number];
export const otherVersion = (version: Version): Version => (version === "current" ? "proposed" : "current");

/** Both apps, each with its own data, and which one is showing. */
export type Apps = { current: AppState; proposed: ProposedState };
export type Prototype = { version: Version; apps: Apps };

export type PrototypeAction =
  | { type: "load"; prototype: Prototype }
  | { type: "switch"; to: Version }
  /** Something done in the version that's showing. The current version ignores what only the proposed update has. */
  | { type: "app"; action: ProposedAction };

export const initialPrototype: Prototype = {
  version: "proposed",
  apps: { current: initialState, proposed: initialProposed },
};

type HasScreen = (version: Version, name: Screen["name"]) => boolean;

/** Each version has its own tickets, so the same number could be a different one. */
const hasSameTicket = (from: AppState, to: AppState, id: number) => {
  const [a, b] = [from, to].map((app) => app.tickets.find((ticket) => ticket.id === id));
  return a !== undefined && b !== undefined && a.type === b.type && a.route === b.route;
};

/** Opens the screen that's open in `from`, if `to` has it. If not, opens Home. Leaves the data alone. */
function openSameScreen<State extends AppState>(from: AppState, to: State, hasScreen: (name: Screen["name"]) => boolean): State {
  const canOpen = (screen: Screen) => hasScreen(screen.name) && (screen.name !== "ticket" || hasSameTicket(from, to, screen.id));
  const settled = { ...to, notice: null, move: initialState.move };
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
        const open = <State extends AppState>(app: State) => openSameScreen(apps[version], app, (name) => hasScreen(to, name));
        return to === "current"
          ? { version: to, apps: { ...apps, current: open(apps.current) } }
          : { version: to, apps: { ...apps, proposed: { ...open(apps.proposed), say: null } } };
      }

      case "app":
        if (version === "proposed") {
          const after = proposedReducer(apps.proposed, action.action);
          return { version, apps: { ...apps, proposed: announce(apps.proposed, action.action, after) } };
        }
        return isAppAction(action.action) ? { version, apps: { ...apps, current: reducer(apps.current, action.action) } } : prototype;
    }
  };

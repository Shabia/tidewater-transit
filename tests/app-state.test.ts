import { describe, expect, it } from "vitest";
import { currentScreen, findSavedTrip, initialState, reducer, type Action } from "@/lib/app-state";
import { findJourneys } from "@/lib/find-journeys";
import { formatTime, NOW } from "@/lib/time";

const run = (...actions: Action[]) => actions.reduce(reducer, initialState);
const openStatus: Action = { type: "open", screen: { name: "networkStatus" } };
const openDetails = (from: string, to: string): Action => ({
  type: "open",
  screen: { name: "details", journey: findJourneys(from, to, NOW)[0], day: "Today" },
});

describe("moving between screens", () => {
  it("remembers each tab's place", () => {
    const state = run(openStatus, { type: "selectTab", tab: "plan" }, { type: "selectTab", tab: "home" });
    expect(currentScreen(state).name).toBe("networkStatus");
  });

  it("returns to the first screen when the current tab is tapped", () => {
    const state = run(openStatus, { type: "selectTab", tab: "home" });
    expect(currentScreen(state).name).toBe("home");
    expect(state.stacks.home).toHaveLength(1);
  });

  it("opens a tab's first screen when asked for a fresh start", () => {
    const state = run({ type: "selectTab", tab: "plan" }, openStatus, { type: "selectTab", tab: "home" }, { type: "selectTab", tab: "plan", fresh: true });
    expect(currentScreen(state).name).toBe("plan");
  });

  it("goes back one screen, and stays put on the first", () => {
    expect(currentScreen(run(openStatus, { type: "back" })).name).toBe("home");
    expect(run({ type: "back" })).toBe(initialState);
  });

  it("puts everything back on reset", () => {
    const state = run({ type: "selectHomeTab", tab: "recent" }, openStatus, { type: "setNotifications", setting: "off" }, { type: "removeTrip", from: "Northquay", to: "Harbour Central" }, { type: "reset" });
    expect({ ...state, move: null }).toEqual({ ...initialState, move: null });
  });

  it("doesn't count a restored state as a move", () => {
    expect(reducer(initialState, { type: "restore", state: run(openStatus) }).move.count).toBe(0);
  });
});

describe("Home tabs", () => {
  it("starts on Saved trips", () => {
    expect(initialState.homeTab).toBe("saved");
  });

  it("remembers the last one opened after leaving Home and tapping Home again", () => {
    const state = run({ type: "selectHomeTab", tab: "recent" }, { type: "selectTab", tab: "plan" }, { type: "selectTab", tab: "home" }, { type: "selectTab", tab: "home" });
    expect(state.homeTab).toBe("recent");
  });

  it("isn't a move, so focus stays on the tab", () => {
    expect(run({ type: "selectHomeTab", tab: "recent" }).move).toEqual(initialState.move);
  });
});

describe("sample trips", () => {
  const departures = (from: string, to: string) => findJourneys(from, to, NOW).slice(0, 3).map(({ departs }) => formatTime(departs));

  it("has Home to work, then Gym", () => {
    expect(initialState.savedTrips.map(({ name, from, to }) => [name, from, to])).toEqual([
      ["Home to work", "Northquay", "Harbour Central"],
      ["Gym", "Harbour Central", "University"],
    ]);
    expect(departures("Harbour Central", "University")).toEqual(["07:53", "08:13", "08:33"]);
  });

  it("has one recent trip, Riverside to Millbrook", () => {
    expect(initialState.recentTrips).toEqual([{ from: "Riverside", to: "Millbrook" }]);
    expect(departures("Riverside", "Millbrook")).toEqual(["07:49", "08:09", "08:29"]);
  });
});

describe("recent trips", () => {
  it("adds a trip when its details open, newest first, with no repeats and three at most", () => {
    const trips = (...actions: Action[]) => run(...actions).recentTrips.map((trip) => trip.to);
    expect(trips(openDetails("Northquay", "Eastgate"))).toEqual(["Eastgate", "Millbrook"]);
    expect(trips(openDetails("Northquay", "Eastgate"), openDetails("Northquay", "Eastgate"))).toEqual(["Eastgate", "Millbrook"]);
    expect(trips(openDetails("Northquay", "Eastgate"), openDetails("Northquay", "Riverside"), openDetails("Northquay", "Saltmarsh"))).toEqual(["Saltmarsh", "Riverside", "Eastgate"]);
  });
});

describe("saved trips", () => {
  const trip = { from: "Millbrook", to: "Riverside" };

  it("saves a trip once, named after its stops", () => {
    const state = run({ type: "saveTrip", ...trip }, { type: "saveTrip", ...trip });
    expect(state.savedTrips).toHaveLength(3);
    expect(findSavedTrip(state, trip)?.name).toBe("Millbrook to Riverside");
  });

  it("restores a removed trip to the same place, with the same name", () => {
    const removed = run({ type: "removeTrip", from: "Northquay", to: "Harbour Central" });
    expect(removed.savedTrips.map(({ name }) => name)).toEqual(["Gym"]);
    expect(reducer(removed, { type: "undoRemove" }).savedTrips).toEqual(initialState.savedTrips);
  });

  it("renames a trip, and uses its stops when the name is empty", () => {
    expect(run({ type: "renameTrip", id: 1, name: "  Office " }).savedTrips[0].name).toBe("Office");
    expect(run({ type: "renameTrip", id: 1, name: " " }).savedTrips[0].name).toBe("Northquay to Harbour Central");
  });
});

describe("buying a ticket", () => {
  const purchase = { from: "Northquay", to: "Harbour Central", type: "Single", journey: null } as const;
  const buy: Action[] = [
    { type: "selectTab", tab: "plan" },
    openDetails("Northquay", "Harbour Central"),
    { type: "open", screen: { name: "buy", ...purchase } },
    { type: "open", screen: { name: "pay", ...purchase } },
    { type: "pay" },
  ];

  it("opens the new ticket, not yet active, and confirms it", () => {
    const state = run(...buy);
    expect(state.tab).toBe("tickets");
    expect(currentScreen(state)).toEqual({ name: "ticket", id: 2 });
    expect(state.tickets[0]).toMatchObject({ type: "Single", route: "Northquay to Harbour Central", active: false });
    expect(state.notice?.text).toBe("Ticket bought");
  });

  it("can't be paid for twice", () => {
    const state = run(...buy);
    expect(state.stacks.plan.map(({ name }) => name)).toEqual(["plan", "details"]);
    expect(reducer(state, { type: "pay" })).toBe(state);
  });

  it("activates a ticket", () => {
    expect(run(...buy, { type: "activateTicket", id: 2 }).tickets[0].active).toBe(true);
  });

  it("starts a monthly pass straight away", () => {
    const state = run({ type: "open", screen: { name: "pay", ...purchase, type: "Monthly pass" } }, { type: "pay" });
    expect(state.tickets[0].active).toBe(true);
  });
});

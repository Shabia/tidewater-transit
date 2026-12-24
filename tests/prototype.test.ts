import { describe, expect, it } from "vitest";
import { currentScreen, currentStack, initialState, type Action, type Screen } from "@/lib/app-state";
import { initialPrototype, makePrototypeReducer, otherVersion, type Prototype } from "@/lib/prototype";

const reduce = makePrototypeReducer(() => true);
const act = (prototype: Prototype, ...actions: Action[]) =>
  actions.reduce((before, action) => reduce(before, { type: "app", action }), prototype);
const swap = (prototype: Prototype, reducer = reduce) => reducer(prototype, { type: "switch", to: otherVersion(prototype.version) });
const showing = ({ version, apps }: Prototype) => apps[version];

const results: Screen = { name: "results", from: "Millbrook", to: "Riverside", day: "Today", time: 460 };
const buy = [
  { type: "selectTab", tab: "tickets" },
  { type: "open", screen: { name: "pay", from: "Northquay", to: "Harbour Central", type: "Single", journey: null } },
  { type: "pay" },
] as const satisfies Action[];

describe("the two versions", () => {
  it("opens on the proposed update", () => {
    expect(initialPrototype.version).toBe("proposed");
  });

  it("changes only the version that's showing", () => {
    const after = act(initialPrototype, { type: "removeTrip", from: "Northquay", to: "Harbour Central" });
    expect(after.apps.proposed.savedTrips).toHaveLength(initialState.savedTrips.length - 1);
    expect(after.apps.current).toBe(initialPrototype.apps.current);
  });

  it("keeps the demo controls out of the current version", () => {
    const current = swap(initialPrototype);
    expect(reduce(current, { type: "app", action: { type: "setSituation", situation: "two" } })).toBe(current);
    expect(current.apps.current).not.toHaveProperty("demo");
  });

  it("resets only the version that's showing", () => {
    const remove = { type: "removeTrip", from: "Northquay", to: "Harbour Central" } as const;
    const bothChanged = act(swap(act(initialPrototype, remove)), remove);
    const { apps } = act(bothChanged, { type: "reset" });
    expect(apps.current.savedTrips).toEqual(initialState.savedTrips);
    expect(apps.proposed.savedTrips).toHaveLength(initialState.savedTrips.length - 1);
  });
});

describe("switching", () => {
  it("opens the same screen, with the screens before it, and leaves the data alone", () => {
    const before = act(initialPrototype, { type: "selectTab", tab: "plan" }, { type: "open", screen: results });
    const after = swap(before);
    expect(after.version).toBe("current");
    expect(showing(after).tab).toBe("plan");
    expect(currentStack(showing(after))).toEqual([{ name: "plan" }, results]);
    expect(showing(after).savedTrips).toBe(before.apps.current.savedTrips);
    expect(showing(after).recentTrips).toBe(before.apps.current.recentTrips);
  });

  it("keeps the tab that was open on Home", () => {
    expect(showing(swap(act(initialPrototype, { type: "selectHomeTab", tab: "recent" }))).homeTab).toBe("recent");
  });

  it("opens Home when the other version doesn't have the screen", () => {
    const withoutResults = makePrototypeReducer((version, name) => version === "proposed" || name !== "results");
    const before = act(initialPrototype, { type: "selectTab", tab: "plan" }, { type: "open", screen: results });
    expect(showing(swap(before, withoutResults)).tab).toBe("home");
    expect(currentScreen(showing(swap(before, withoutResults)))).toEqual({ name: "home" });
  });

  it("opens Home when the ticket was only bought in one version", () => {
    const after = swap(act(initialPrototype, ...buy));
    expect(currentScreen(showing(after))).toEqual({ name: "home" });
    expect(after.apps.proposed.tickets.length).toBe(after.apps.current.tickets.length + 1);
  });

  it("opens the same ticket when both versions have it", () => {
    const ticket: Screen = { name: "ticket", id: initialState.tickets[0].id };
    const before = act(initialPrototype, { type: "selectTab", tab: "tickets" }, { type: "open", screen: ticket });
    expect(currentScreen(showing(swap(before)))).toEqual(ticket);
  });

  it("doesn't open a different ticket that has the same number", () => {
    const single = act(initialPrototype, ...buy);
    const dayTicket = act(
      { ...single, version: "current" },
      { type: "selectTab", tab: "tickets" },
      { type: "open", screen: { name: "pay", from: "Northquay", to: "Harbour Central", type: "Day ticket", journey: null } },
      { type: "pay" },
    );
    expect(dayTicket.apps.current.tickets[0].id).toBe(dayTicket.apps.proposed.tickets[0].id);
    expect(currentScreen(showing(swap(dayTicket)))).toEqual({ name: "home" });
  });

  it("drops old confirmations and doesn't count as a move, so focus stays on the switch", () => {
    const before = act(initialPrototype, { type: "swapPlan" });
    const back = swap(swap(before));
    expect(showing(back).notice).toBeNull();
    expect(showing(back).move.count).toBe(0);
  });

  it("does nothing when that version is already showing", () => {
    expect(reduce(initialPrototype, { type: "switch", to: "proposed" })).toBe(initialPrototype);
  });
});

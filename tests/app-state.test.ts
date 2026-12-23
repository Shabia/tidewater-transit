import { describe, expect, it } from "vitest";
import { currentScreen, initialState, reducer, type Action } from "@/lib/app-state";

const run = (...actions: Action[]) => actions.reduce(reducer, initialState);
const openStatus: Action = { type: "open", screen: { name: "networkStatus" } };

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

  it("goes back one screen, and stays put on the first", () => {
    expect(currentScreen(run(openStatus, { type: "back" })).name).toBe("home");
    expect(run({ type: "back" })).toBe(initialState);
  });

  it("puts everything back on reset", () => {
    const state = run(openStatus, { type: "selectTab", tab: "account" }, { type: "reset" });
    expect(state).toMatchObject({ tab: "home", stacks: initialState.stacks, savedTrips: initialState.savedTrips });
  });

  it("doesn't count a restored state as a move", () => {
    const saved = run(openStatus);
    expect(reducer(initialState, { type: "restore", state: saved }).move.count).toBe(0);
  });
});

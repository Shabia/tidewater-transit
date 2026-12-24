import { describe, expect, it } from "vitest";
import { initialState, reducer, type AppState } from "@/lib/app-state";
import { readSavedState } from "@/lib/saved-state";

const read = (state: unknown) => readSavedState(JSON.stringify(state));
const change = (changes: Record<string, unknown>) => ({ ...initialState, ...changes });

describe("reading what was saved in the browser", () => {
  it("returns what was saved", () => {
    const state: AppState = [
      { type: "selectHomeTab", tab: "recent" } as const,
      { type: "saveTrip", from: "Millbrook", to: "Riverside" } as const,
      { type: "open", screen: { name: "results", from: "Millbrook", to: "Riverside", day: "Today", time: 460 } } as const,
    ].reduce(reducer, initialState);
    expect(read(state)).toEqual(state);
  });

  it("opens Saved trips when no Home tab was saved", () => {
    expect(read(change({ homeTab: undefined }))?.homeTab).toBe("saved");
    expect(read(change({ homeTab: "favourites" }))?.homeTab).toBe("saved");
    // Travel info used to be a tab.
    expect(read(change({ homeTab: "info" }))?.homeTab).toBe("saved");
  });

  it.each([
    ["nothing", null],
    ["text that isn't JSON", "{oops"],
    ["null", "null"],
    ["a list", "[]"],
    ["an empty object", "{}"],
  ])("ignores %s", (_, saved) => {
    expect(readSavedState(saved)).toBeNull();
  });

  it.each([
    ["an unknown tab", { tab: "map" }],
    ["a missing stack", { stacks: { ...initialState.stacks, plan: undefined } }],
    ["an empty stack", { stacks: { ...initialState.stacks, home: [] } }],
    ["a screen that doesn't exist", { stacks: { ...initialState.stacks, home: [{ name: "home" }, { name: "map" }] } }],
    ["a screen with no details", { stacks: { ...initialState.stacks, home: [{ name: "home" }, { name: "details" }] } }],
    ["a trip to a stop that doesn't exist", { savedTrips: [{ id: 1, name: "Old", from: "Northquay", to: "Oldtown" }] }],
    ["recent trips that aren't a list", { recentTrips: "University" }],
    ["a ticket with no lines", { tickets: [{ id: 1, type: "Single", route: "A to B", ends: "", active: true }] }],
    ["an unknown notification setting", { notifications: "email" }],
    ["a missing plan", { planForm: undefined }],
  ])("ignores a copy with %s", (_, changes) => {
    expect(read(change(changes))).toBeNull();
  });
});

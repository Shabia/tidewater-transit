import { describe, expect, it } from "vitest";
import { situationIds } from "@/data/disruptions";
import { currentScreen } from "@/lib/app-state";
import { clockFor } from "@/lib/demo";
import { initialProposed, proposedReducer, type ProposedAction, type ProposedState } from "@/lib/proposed-state";
import { readProposedState } from "@/lib/saved-state";
import { formatTime } from "@/lib/time";

const run = (...actions: ProposedAction[]) => actions.reduce(proposedReducer, initialProposed);
const clock = (state: ProposedState) => formatTime(clockFor(state.demo));
const endTimeChanges = { type: "changeEndTime" } as const;
const disruptionEnds = { type: "endDisruption" } as const;

describe("the demo controls", () => {
  it("start with one saved trip disrupted", () => {
    expect(initialProposed.demo).toEqual({ situation: "one", phase: "start", view: "app", lockStyle: "iphone" });
  });

  it("change the clock", () => {
    expect(clock(initialProposed)).toBe("07:40");
    expect(clock(run(endTimeChanges))).toBe("07:44");
    expect(clock(run(disruptionEnds))).toBe("07:45");
    expect(clock(run(endTimeChanges, disruptionEnds))).toBe("07:45");
    expect(clock(run({ type: "setSituation", situation: "later" }))).toBe("06:30");
  });

  it("start Plan's time at the clock", () => {
    for (const situation of situationIds) {
      const state = run({ type: "setSituation", situation });
      expect(state.planForm.time).toBe(clock(state));
    }
    expect(run({ type: "setSituation", situation: "later" }, { type: "reset" }).planForm.time).toBe("07:40");
  });

  it("can't change the end time once the disruption is over", () => {
    const over = run(disruptionEnds);
    expect(proposedReducer(over, endTimeChanges)).toBe(over);
  });

  it("only have a next step when one saved trip is disrupted", () => {
    const two = run({ type: "setSituation", situation: "two" });
    expect(proposedReducer(two, endTimeChanges)).toBe(two);
    expect(proposedReducer(two, disruptionEnds)).toBe(two);
  });

  it("start again when the situation changes, but keep the settings", () => {
    const changed: ProposedState = {
      ...run(endTimeChanges, { type: "removeTrip", from: "Northquay", to: "Harbour Central" }, { type: "selectTab", tab: "account" }),
    };
    const settings = { ...changed.settings, needs: { ...changed.settings.needs, stepFree: true } };
    const after = proposedReducer({ ...changed, settings }, { type: "setSituation", situation: "noStepFree" });
    expect(after.demo).toMatchObject({ situation: "noStepFree", phase: "start" });
    expect(after.settings).toBe(settings);
    expect(after.savedTrips).toEqual(initialProposed.savedTrips);
    expect(currentScreen(after).name).toBe("home");
  });

  it.each([
    ["one", 1],
    ["two", 2],
    ["recent", 2],
    ["twoOneNoRoutes", 2],
    ["others", 1],
  ] as const)("add a Valley Line day ticket only when it's needed, in the situation %s", (situation, count) => {
    const { tickets } = run({ type: "setSituation", situation });
    expect(tickets).toHaveLength(count);
    expect(tickets.some(({ type, lines }) => type === "Day ticket" && lines.includes("Valley Line"))).toBe(count === 2);
  });

  it("show another part of the phone without changing the app", () => {
    const before = run({ type: "selectTab", tab: "tickets" });
    const after = proposedReducer(before, { type: "setView", view: "lockScreen" });
    expect(after.demo.view).toBe("lockScreen");
    expect(after.stacks).toBe(before.stacks);
    expect(after.tab).toBe("tickets");
  });

  it("are cleared by reset, along with the settings", () => {
    const changed = run({ type: "setSituation", situation: "two" });
    const reset = proposedReducer({ ...changed, settings: { ...changed.settings, needs: { ...changed.settings.needs, stepFree: true } } }, { type: "reset" });
    expect({ ...reset, move: null, say: null }).toEqual({ ...initialProposed, move: null });
  });
});

describe("reading what the proposed update saved", () => {
  const read = (state: unknown) => readProposedState(JSON.stringify(state));

  it("returns what was saved", () => {
    const state = run({ type: "setSituation", situation: "two" }, { type: "setLockStyle", style: "android" });
    expect(read(state)).toEqual({ ...state, say: null });
  });

  it.each([
    ["no demo controls", { demo: undefined }],
    ["an unknown situation", { demo: { ...initialProposed.demo, situation: "flood" } }],
    ["a next step that doesn't belong", { demo: { ...initialProposed.demo, situation: "two", phase: "ended" } }],
    ["no settings", { settings: undefined }],
    ["an unknown setting", { settings: { ...initialProposed.settings, notifications: { ...initialProposed.settings.notifications, disruptions: { how: "email" } } } }],
    ["a missing travel need", { settings: { ...initialProposed.settings, needs: { stepFree: true } } }],
    ["a tab that doesn't exist", { tab: "map" }],
  ])("ignores a copy with %s", (_, changes) => {
    expect(read({ ...initialProposed, ...changes })).toBeNull();
  });
});

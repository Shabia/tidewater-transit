import { describe, expect, it } from "vitest";
import { currentScreen } from "@/lib/app-state";
import { homeAlerts, waysFor } from "@/lib/my-trips";
import { initialProposed, proposedReducer, type ProposedAction, type ProposedState } from "@/lib/proposed-state";
import { readProposedState } from "@/lib/saved-state";
import { countNeeds, initialNotifications } from "@/lib/settings";
import * as words from "@/lib/words";

const runFrom = (state: ProposedState, ...actions: ProposedAction[]) => actions.reduce(proposedReducer, state);
const run = (...actions: ProposedAction[]) => runFrom(initialProposed, ...actions);
const alerts = (state: ProposedState) => homeAlerts(state).map(({ name }) => name);
const tell = (panel: "disruptions" | "general", how: "push" | "inApp" | "off") => ({ type: "setWayToTell", panel, how }) as const;
const tick = (field: "all" | "saved" | "recent" | "lockScreen" | "badge", on: boolean) =>
  ({ type: "tickNotification", panel: "disruptions", field, on }) as const;
const need = (id: "stepFree" | "usualLine" | "toilets", on = true) => ({ type: "setNeed", id, on }) as const;

describe("notification settings", () => {
  it("changes one panel at a time, and keeps its ticks", () => {
    const { disruptions, general } = run(tell("general", "off"), tell("disruptions", "inApp")).settings.notifications;
    expect(general).toEqual({ ...initialNotifications.general, how: "off" });
    expect(disruptions).toEqual({ ...initialNotifications.disruptions, how: "inApp" });
  });

  it("takes the alert off Home when disruption alerts are off, and puts it back", () => {
    const off = run(tell("disruptions", "off"));
    expect(alerts(off)).toEqual([]);
    expect(alerts(runFrom(off, tell("disruptions", "inApp")))).toEqual(["Home to work"]);
    expect(alerts(run(tell("general", "off")))).toEqual(["Home to work"]);
  });

  it("treats trips that aren't ticked as off", () => {
    const recent = { type: "setSituation", situation: "recent" } as const;
    expect(alerts(run(tick("saved", false)))).toEqual([]);
    expect(alerts(run(tick("saved", false), recent))).toEqual(["Riverside to Millbrook"]);
    expect(alerts(run(tick("recent", false), recent))).toEqual([]);
    expect(alerts(run(tick("saved", false), tick("all", true)))).toEqual(["Home to work"]);
  });

  it("ignores a tick box that isn't in that panel", () => {
    expect(run({ type: "tickNotification", panel: "general", field: "saved", on: false })).toBe(initialProposed);
  });

  it("is kept when the situation changes and after a reload, and cleared by reset", () => {
    const state = run(tell("disruptions", "off"), need("toilets"));
    const next = runFrom(state, { type: "setSituation", situation: "two" });
    expect(next.settings).toEqual(state.settings);
    expect(readProposedState(JSON.stringify(next))?.settings).toEqual(state.settings);
    expect(runFrom(next, { type: "reset" }).settings).toEqual(initialProposed.settings);
  });
});

describe("travel needs", () => {
  it("says how many are chosen", () => {
    expect(words.needsChosen(countNeeds(initialProposed.settings.needs))).toBe("None chosen");
    expect(words.needsChosen(countNeeds(run(need("stepFree"), need("toilets")).settings.needs))).toBe("2 chosen");
    expect(words.needsChosen(countNeeds(run(need("stepFree"), need("stepFree", false)).settings.needs))).toBe("None chosen");
  });

  it("changes the disruption page", () => {
    expect(waysFor(run(need("stepFree")), "homeToWork").shown.map(({ service }) => service)).toEqual(["Hill Line train", "Bus 7"]);
  });
});

describe("showing all journeys in results", () => {
  const results = { type: "open", screen: { name: "results", from: "Millbrook", to: "Harbour Central", day: "Today", time: 460 } } as const;
  const showAll = { type: "showAllJourneys" } as const;
  const showsAll = (state: ProposedState) => {
    const screen = currentScreen(state);
    return screen.name === "results" && screen.showAll === true;
  };

  it("lasts until they leave the page", () => {
    const state = run(need("stepFree"), results, showAll);
    expect(showsAll(state)).toBe(true);
    expect(showsAll(runFrom(state, { type: "selectTab", tab: "plan" }, { type: "selectTab", tab: "home" }))).toBe(false);
    expect(showsAll(runFrom(state, { type: "back" }, results))).toBe(false);
    expect(readProposedState(JSON.stringify(state))).not.toBeNull();
  });
});

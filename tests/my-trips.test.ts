import { describe, expect, it } from "vitest";
import { currentStack, type Screen } from "@/lib/app-state";
import { findTrip, homeAlerts, myTrips, pickedJourney, waysFor } from "@/lib/my-trips";
import { initialProposed, proposedReducer, type ProposedAction, type ProposedState } from "@/lib/proposed-state";
import { readProposedState } from "@/lib/saved-state";
import * as words from "@/lib/words";

const runFrom = (state: ProposedState, ...actions: ProposedAction[]) => actions.reduce(proposedReducer, state);
const run = (...actions: ProposedAction[]) => runFrom(initialProposed, ...actions);
const situation = (id: ProposedState["demo"]["situation"]) => ({ type: "setSituation", situation: id }) as const;
const open = (tripId: string) => ({ type: "openTrip", tripId }) as const;
const pick = (journeyId: string) => ({ type: "pickJourney", journeyId }) as const;
const tab = (id: ProposedState["tab"]) => ({ type: "selectTab", tab: id }) as const;
const back = { type: "back" } as const;
const names = (state: ProposedState) => currentStack(state).map(({ name }) => name);
const withStepFree = (state: ProposedState): ProposedState => ({
  ...state,
  settings: { ...state.settings, needs: { ...state.settings.needs, stepFree: true } },
});
const withAlertsOff = (state: ProposedState): ProposedState => {
  const { notifications } = state.settings;
  return { ...state, settings: { ...state.settings, notifications: { ...notifications, disruptions: { ...notifications.disruptions, how: "off" } } } };
};

describe("opening the disruption page", () => {
  it("opens in the Plan tab, on top of what was there", () => {
    const state = run(open("homeToWork"));
    expect(state.tab).toBe("plan");
    expect(names(state)).toEqual(["plan", "disruption"]);
    expect(findTrip(state, "homeToWork")?.name).toBe("Home to work");
  });

  it("goes back to wherever it was opened", () => {
    expect(names(run(open("homeToWork"), back))).toEqual(["home"]);
    const fromTickets = run(tab("tickets"), open("homeToWork"), back);
    expect(fromTickets.tab).toBe("tickets");
    expect(fromTickets.stacks.plan).toEqual([{ name: "plan" }]);
    expect(names(run(tab("plan"), open("homeToWork"), back))).toEqual(["plan"]);
  });

  it("keeps the journeys someone was looking at in Plan", () => {
    const results: Screen = { name: "results", from: "Millbrook", to: "Riverside", day: "Today", time: 460 };
    const state = run(tab("plan"), { type: "open", screen: results }, tab("home"), open("homeToWork"));
    expect(names(state)).toEqual(["plan", "results", "disruption"]);
    expect(runFrom(state, back).stacks.plan).toEqual([{ name: "plan" }, results]);
  });

  it("never has two open", () => {
    expect(names(run(situation("two"), open("homeToWork"), tab("home"), open("gym")))).toEqual(["plan", "disruption"]);
  });

  it("ignores a trip that isn't in this situation", () => {
    expect(run(open("gym"))).toBe(initialProposed);
  });

  it("still opens after someone deletes the trip", () => {
    const state = run(open("homeToWork"), { type: "removeTrip", from: "Northquay", to: "Harbour Central" });
    expect(findTrip(state, "homeToWork")?.name).toBe("Northquay to Harbour Central");
    expect(myTrips(state)).toEqual([]);
  });

  it("is remembered after a reload, unless its trip doesn't exist", () => {
    const state = run(open("homeToWork"), pick("bus7"));
    expect(readProposedState(JSON.stringify(state))).toEqual({ ...state, say: null });
    const wrong = { ...state, stacks: { ...state.stacks, plan: [{ name: "plan" }, { name: "disruption", tripId: "gym", from: "home", picked: null, showAll: false }] } };
    expect(readProposedState(JSON.stringify(wrong))).toBeNull();
  });
});

describe("picking a journey", () => {
  it("starts with nothing picked", () => {
    expect(pickedJourney(run(open("homeToWork")))).toBeNull();
  });

  it("remembers the pick when they look at another tab", () => {
    expect(pickedJourney(run(open("homeToWork"), pick("bus7"), tab("tickets"), tab("plan")))?.service).toBe("Bus 7");
  });

  it("forgets it when they go back", () => {
    expect(pickedJourney(run(open("homeToWork"), pick("bus7"), back, open("homeToWork")))).toBeNull();
  });

  it("only allows a journey that's showing", () => {
    expect(pickedJourney(withStepFree(run(open("homeToWork"), pick("replacementBus"))))).toBeNull();
  });
});

describe("showing all journeys", () => {
  const filtered = withStepFree(run(open("homeToWork")));
  const showAll = { type: "showAllJourneys" } as const;

  it("shows them all without changing the setting", () => {
    expect(waysFor(filtered, "homeToWork").shown).toHaveLength(2);
    const all = runFrom(filtered, showAll);
    expect(waysFor(all, "homeToWork").shown).toHaveLength(3);
    expect(all.settings.needs.stepFree).toBe(true);
  });

  it("lasts until they leave the page", () => {
    expect(waysFor(runFrom(filtered, showAll, tab("home"), tab("plan")), "homeToWork").shown).toHaveLength(2);
    expect(waysFor(runFrom(filtered, showAll, back, open("homeToWork")), "homeToWork").shown).toHaveLength(2);
  });
});

describe("alerts on Home", () => {
  it("has one for each of their trips that's late", () => {
    expect(homeAlerts(run(situation("none")))).toEqual([]);
    expect(homeAlerts(initialProposed).map(({ name }) => name)).toEqual(["Home to work"]);
    expect(homeAlerts(run(situation("two")))).toHaveLength(2);
    expect(homeAlerts(run(situation("later")))).toHaveLength(1);
  });

  it("has none when alerts are off", () => {
    expect(homeAlerts(withAlertsOff(initialProposed))).toEqual([]);
  });

  it("knows which trips have no other way", () => {
    expect(homeAlerts(run(situation("twoOneNoRoutes"))).map(({ hasOtherWays }) => hasOtherWays)).toEqual([false, true]);
  });

  it("still offers other ways when none are step free, because the page can show them", () => {
    expect(homeAlerts(withStepFree(run(situation("noStepFree"))))[0].hasOtherWays).toBe(true);
  });
});

describe("the words in the brief", () => {
  const [trip] = homeAlerts(initialProposed);
  const ways = waysFor(initialProposed, "homeToWork").shown;

  it("has the alert", () => {
    expect(words.lateTitle(trip)).toBe("Home to work: 40 min late");
    expect(words.reason(trip)).toBe("Signal failure, ends around 08:30");
    expect(words.tripsDisrupted(2)).toBe("2 of your trips are disrupted");
  });

  it("has the disruption page", () => {
    expect(words.trainLate(trip)).toBe("07:47 is 40 min late");
    expect(words.issued(trip)).toBe("Tidewater Transit, updated 07:32");
  });

  it("names the journey on the Switch button", () => {
    expect(ways.map(words.switchButton)).toEqual(["Switch to the 07:50 bus", "Switch to the 08:00 train", "Buy £2.80 ticket and switch"]);
  });

  it("reads out each journey in full", () => {
    expect(words.journeyForScreenReaders(ways[2])).toBe(
      "Bus 7, arrives first, leaves 07:45, journey time 30 min, arrives 08:15, 10 min late, new ticket £2.80, step free",
    );
    expect(words.journeyForScreenReaders(ways[0])).toContain("ticket valid, step free not confirmed");
  });
});

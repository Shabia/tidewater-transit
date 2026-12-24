import { describe, expect, it } from "vitest";
import { badgeCount, inAppAlert, lockScreenAlerts, phoneClock } from "@/lib/alerts";
import { currentScreen, currentStack, type Screen } from "@/lib/app-state";
import { homeAlerts } from "@/lib/my-trips";
import { initialProposed, proposedReducer, type ProposedAction, type ProposedState } from "@/lib/proposed-state";
import { readProposedState } from "@/lib/saved-state";
import { formatTime } from "@/lib/time";
import * as words from "@/lib/words";

const runFrom = (state: ProposedState, ...actions: ProposedAction[]) => actions.reduce(proposedReducer, state);
const run = (...actions: ProposedAction[]) => runFrom(initialProposed, ...actions);
const situation = (id: ProposedState["demo"]["situation"]) => ({ type: "setSituation", situation: id }) as const;
const tell = (how: "push" | "inApp" | "off") => ({ type: "setWayToTell", panel: "disruptions", how }) as const;
const tick = (field: "saved" | "recent" | "lockScreen" | "badge", on: boolean) =>
  ({ type: "tickNotification", panel: "disruptions", field, on }) as const;
const tab = (id: ProposedState["tab"]) => ({ type: "selectTab", tab: id }) as const;
const open = (screen: Screen) => ({ type: "open", screen }) as const;
const close = (tripId: string) => ({ type: "closeAlert", tripId }) as const;
const titles = (state: ProposedState) => lockScreenAlerts(state).map(({ title }) => title);

/** Where a person is told, with Tickets open. */
const places = (...actions: ProposedAction[]) => {
  const state = run(...actions, tab("tickets"));
  return { lockScreen: lockScreenAlerts(state).length, badge: badgeCount(state), inApp: inAppAlert(state) !== null, home: homeAlerts(state).length };
};

describe("the table of settings", () => {
  it("push: everywhere, if ticked", () => {
    expect(places(tell("push"))).toEqual({ lockScreen: 1, badge: 1, inApp: true, home: 1 });
    expect(places(tick("lockScreen", false))).toEqual({ lockScreen: 0, badge: 1, inApp: true, home: 1 });
    expect(places(tick("badge", false))).toEqual({ lockScreen: 1, badge: 0, inApp: true, home: 1 });
  });

  it("in app only: never on the lock screen", () => {
    expect(places(tell("inApp"))).toEqual({ lockScreen: 0, badge: 1, inApp: true, home: 1 });
    expect(places(tell("inApp"), tick("badge", false))).toEqual({ lockScreen: 0, badge: 0, inApp: true, home: 1 });
  });

  it("off: nowhere", () => {
    expect(places(tell("off"))).toEqual({ lockScreen: 0, badge: 0, inApp: false, home: 0 });
  });

  it("only Home, when the train is more than an hour away", () => {
    expect(places(situation("later"))).toEqual({ lockScreen: 0, badge: 0, inApp: false, home: 1 });
  });

  it("nowhere, when nothing of theirs is disrupted", () => {
    for (const id of ["none", "others"] as const) expect(places(situation(id))).toEqual({ lockScreen: 0, badge: 0, inApp: false, home: 0 });
  });

  it("nowhere, once they've switched", () => {
    const state = run({ type: "openTrip", tripId: "homeToWork" }, { type: "pickJourney", journeyId: "replacementBus" }, { type: "switchJourney" }, tab("tickets"));
    expect([lockScreenAlerts(state).length, badgeCount(state), inAppAlert(state)]).toEqual([0, 0, null]);
  });
});

describe("the lock screen", () => {
  it("uses the words in the brief", () => {
    expect(lockScreenAlerts(initialProposed)[0]).toMatchObject({
      title: "Home to work: 40 min late",
      lines: ["Signal failure, ends around 08:30", "Tap for other ways"],
    });
    expect(lockScreenAlerts(run(situation("noRoutes")))[0].lines).toEqual(["Signal failure, ends around 08:30", "No alternative routes available"]);
  });

  it("puts the newest first, and shows when it arrived", () => {
    const two = run(situation("two"));
    expect(titles(two)).toEqual(["Gym: 15 min late", "Home to work: 40 min late"]);
    expect(formatTime(phoneClock(two))).toBe("07:36");
    expect(lockScreenAlerts(two).map(({ sentAt }) => words.sentAgo(sentAt, phoneClock(two)))).toEqual(["now", "4 min ago"]);
    expect(formatTime(phoneClock(initialProposed))).toBe("07:32");
  });

  it("shows the time now when there's no alert", () => {
    expect(formatTime(phoneClock(run(situation("later"))))).toBe("06:30");
    expect(formatTime(phoneClock(run(situation("none"))))).toBe("07:40");
  });

  it("opens the disruption page for that trip, and Back goes to Home", () => {
    const state = run(situation("two"), tab("account"), { type: "setView", view: "lockScreen" }, { type: "openAlert", tripId: "gym" });
    expect(state.demo.view).toBe("app");
    expect(currentScreen(state)).toMatchObject({ name: "disruption", tripId: "gym" });
    expect(currentStack(runFrom(state, { type: "back" }))).toEqual([{ name: "home" }]);
  });
});

describe("the app badge", () => {
  it("counts their disrupted trips", () => {
    expect(badgeCount(run(situation("two")))).toBe(2);
    expect(words.newAlerts(1)).toBe("1 new alert");
    expect(words.newAlerts(2)).toBe("2 new alerts");
  });

  it("opens Home", () => {
    const state = run(tab("tickets"), { type: "setView", view: "homeScreen" }, { type: "openApp" });
    expect(state.demo.view).toBe("app");
    expect(currentStack(state)).toEqual([{ name: "home" }]);
  });
});

describe("the alert inside the app", () => {
  it("shows on every page except four", () => {
    expect(inAppAlert(run())).toBeNull();
    for (const id of ["plan", "tickets", "account"] as const) expect(inAppAlert(run(tab(id)))?.name).toBe("Home to work");
    expect(inAppAlert(run(open({ name: "networkStatus" })))?.name).toBe("Home to work");
    expect(inAppAlert(run({ type: "openTrip", tripId: "homeToWork" }))).toBeNull();
    expect(inAppAlert(run({ type: "openTrip", tripId: "homeToWork" }, { type: "pickJourney", journeyId: "bus7" }, { type: "switchJourney" }))).toBeNull();
    expect(inAppAlert(run(open({ name: "pay", from: "Northquay", to: "Eastgate", type: "Single", journey: null })))).toBeNull();
  });

  it("stays closed, without changing Home", () => {
    const state = run(tab("tickets"), close("homeToWork"));
    expect(inAppAlert(state)).toBeNull();
    expect(inAppAlert(runFrom(state, tab("account")))).toBeNull();
    expect(homeAlerts(state)).toHaveLength(1);
    expect(badgeCount(state)).toBe(1);
    expect(readProposedState(JSON.stringify(state))?.closedAlerts).toEqual(["homeToWork"]);
  });

  it("moves focus to the title without scrolling when it's closed", () => {
    const before = run(tab("tickets"));
    const after = runFrom(before, close("homeToWork"));
    expect(after.move).toEqual({ count: before.move.count + 1, to: "stay" });
  });

  it("shows the newest of two, then the other", () => {
    const state = run(situation("two"), tab("tickets"));
    expect(inAppAlert(state)?.name).toBe("Gym");
    expect(inAppAlert(runFrom(state, close("gym")))?.name).toBe("Home to work");
    expect(inAppAlert(runFrom(state, close("gym"), close("homeToWork")))).toBeNull();
  });

  it("comes back with a new situation or a reset", () => {
    const state = run(tab("tickets"), close("homeToWork"));
    expect(runFrom(state, situation("one")).closedAlerts).toEqual([]);
    expect(runFrom(state, { type: "reset" }).closedAlerts).toEqual([]);
  });

  it("goes back to the page they were on", () => {
    const state = run(tab("tickets"), { type: "openTrip", tripId: "homeToWork" }, { type: "back" });
    expect(currentStack(state)).toEqual([{ name: "tickets" }]);
  });
});

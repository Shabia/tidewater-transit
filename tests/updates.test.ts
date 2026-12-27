import { describe, expect, it } from "vitest";
import { badgeCount, inAppAlert, lockScreenAlerts, phoneClock, tripToldAbout } from "@/lib/alerts";
import { currentScreen } from "@/lib/app-state";
import { minutesSooner } from "@/lib/disruptions";
import { findTrip, homeAlerts, pickedJourney, type TripNow } from "@/lib/my-trips";
import { initialProposed, proposedReducer, type ProposedAction, type ProposedState } from "@/lib/proposed-state";
import { initialPrototype, makePrototypeReducer, type Prototype } from "@/lib/prototype";
import { readProposedState } from "@/lib/saved-state";
import { formatTime } from "@/lib/time";
import * as words from "@/lib/words";
import { hasScreen } from "@/screens";

const runFrom = (state: ProposedState, ...actions: ProposedAction[]) => actions.reduce(proposedReducer, state);
const run = (...actions: ProposedAction[]) => runFrom(initialProposed, ...actions);
const open = { type: "openTrip", tripId: "homeToWork" } as const;
const pick = (journeyId: string) => ({ type: "pickJourney", journeyId }) as const;
const switchNow = { type: "switchJourney" } as const;
const change = { type: "changeEndTime" } as const;
const end = { type: "endDisruption" } as const;
const tickets = { type: "selectTab", tab: "tickets" } as const;
const lockScreen = { type: "setView", view: "lockScreen" } as const;
const tapAlert = { type: "openAlert", tripId: "homeToWork" } as const;
const off = { type: "setWayToTell", panel: "disruptions", how: "off" } as const;
const switched = [open, pick("replacementBus"), switchNow] as const;
const trip = (state: ProposedState) => findTrip(state, "homeToWork") as TripNow;

/** What's read out after the last of these. */
const said = (...actions: ProposedAction[]) => {
  const reducer = makePrototypeReducer(hasScreen);
  const last = actions.at(-1) as ProposedAction;
  const before = actions.slice(0, -1).reduce<Prototype>((state, action) => reducer(state, { type: "app", action }), initialPrototype);
  const after = reducer(before, { type: "app", action: last });
  return after.apps.proposed.say === before.apps.proposed.say ? null : (after.apps.proposed.say?.text ?? null);
};

describe("the end time changes", () => {
  it("uses the words in the brief", () => {
    const after = trip(run(change));
    expect(words.lateTitle(after)).toBe("Home to work: 70 min late");
    expect(words.cause(after)).toBe("Signal failure");
    expect(words.nowEnds(after)).toBe("Now ends around 09:00");
    expect(words.endWas(after)).toBe("It was 08:30. Updated 07:44");
  });

  it("changes the alert they have, without adding another", () => {
    const state = run(change);
    expect([homeAlerts(state).length, badgeCount(state), lockScreenAlerts(state).length]).toEqual([1, 1, 1]);
    expect(inAppAlert(runFrom(state, tickets))?.firstEnd).not.toBeNull();
  });

  it("changes the lock screen", () => {
    const state = run(change);
    expect(lockScreenAlerts(state)[0]).toMatchObject({
      title: "Home to work: 70 min late",
      lines: ["Now ends around 09:00, not 08:30", "Tap for other ways"],
    });
    expect(formatTime(phoneClock(state))).toBe("07:44");
  });

  it("leaves the lock screen alone if it moves by less than 10 minutes", () => {
    const first = trip(initialProposed);
    const later = trip(run(change));
    const endingAt = (minutes: number): TripNow => ({
      ...later,
      update: { ...later.update, record: { ...later.update.record, endsAround: first.update.record.endsAround + minutes } },
    });
    expect(tripToldAbout(endingAt(9), first)).toBe(first);
    expect(tripToldAbout(endingAt(-9), first)).toBe(first);
    expect(tripToldAbout(endingAt(10), first)).toEqual(endingAt(10));
    expect(tripToldAbout(first, first)).toBe(first);
  });

  it("keeps the journey they picked", () => {
    const state = run(open, pick("bus7"), change);
    expect(pickedJourney(state)).toMatchObject({ id: "bus7", minutesLate: 25 });
  });

  it("doesn't bring back an alert they closed", () => {
    expect(inAppAlert(run(tickets, { type: "closeAlert", tripId: "homeToWork" }, change))).toBeNull();
  });

  it("doesn't tell someone who has switched", () => {
    const state = run(...switched, change);
    expect([homeAlerts(state).length, badgeCount(state), lockScreenAlerts(state).length]).toEqual([0, 0, 0]);
    expect(said(...switched, change)).toBeNull();
  });

  it("is read out", () => {
    expect(said(change)).toBe("Home to work: 70 min late. Signal failure. Now ends around 09:00");
    expect(said(off, change)).toBeNull();
    // Unless it's on the page they're looking at.
    expect(said(off, open, change)).toBe("Home to work: 70 min late. Signal failure. Now ends around 09:00");
  });
});

describe("what was read out", () => {
  const reducer = makePrototypeReducer(hasScreen);
  const sayAfter = (...actions: ProposedAction[]) =>
    actions.reduce<Prototype>((state, action) => reducer(state, { type: "app", action }), initialPrototype).apps.proposed.say;
  const one = { type: "setSituation", situation: "one" } as const;

  it("goes when they do something else, so a screen reader can't find it once it's untrue", () => {
    expect(sayAfter(one)?.text).toContain("40 min late");
    expect(sayAfter(one, off)).toBeNull();
    expect(sayAfter(one, { type: "removeTrip", from: "Northquay", to: "Harbour Central" })).toBeNull();
    expect(sayAfter(change, { type: "selectTab", tab: "account" })).toBeNull();
  });

  it("stays if nothing changed", () => {
    expect(sayAfter(change, change)?.text).toContain("70 min late");
  });
});

describe("the end time changes while they're paying to switch", () => {
  const paying = [open, pick("bus7"), switchNow] as const;

  it("goes back to the trip's page if the journey they picked has changed", () => {
    const before = run(...paying);
    const after = runFrom(before, change);
    expect(currentScreen(after)).toMatchObject({ name: "disruption", tripId: "homeToWork", picked: "bus7" });
    expect(formatTime(pickedJourney(after)?.departs ?? 0)).toBe("08:00");
    expect(after.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(after.move.count).toBe(before.move.count + 1);
    expect(runFrom(after, { type: "payAndSwitch" }).tickets).toEqual(before.tickets);
    expect(said(...paying, change)).toBe("Home to work: 70 min late. Signal failure. Now ends around 09:00");
  });

  it("closes the page if they've gone to another tab, without moving them", () => {
    const before = run(...paying, { type: "selectTab", tab: "account" });
    const after = runFrom(before, change);
    expect(after.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(currentScreen(after)).toEqual(currentScreen(before));
    expect(after.move).toEqual(before.move);
  });

  it("lets them pay for the new time", () => {
    const state = run(...paying, change, switchNow, { type: "payAndSwitch" });
    expect(formatTime(trip(state).switched?.departs ?? 0)).toBe("08:00");
  });
});

describe("it's over and they stayed", () => {
  it("takes away every alert", () => {
    const state = run(change, end);
    expect([homeAlerts(state).length, badgeCount(state), inAppAlert(runFrom(state, tickets))]).toEqual([0, 0, null]);
  });

  it("tells them on the lock screen, and opens Home", () => {
    const state = run(end);
    expect(lockScreenAlerts(state)).toMatchObject([
      { good: true, title: "Home to work is running again", lines: ["07:47 now leaves at 07:55.", "Arrive 08:13 - 8 min late"] },
    ]);
    expect(formatTime(phoneClock(state))).toBe("07:45");
    const opened = runFrom(state, lockScreen, tapAlert);
    expect(opened.demo.view).toBe("app");
    expect(currentScreen(opened).name).toBe("home");
  });

  it("offers no other journeys", () => {
    expect(trip(run(end)).hasOtherWays).toBe(false);
    expect(pickedJourney(run(open, pick("replacementBus"), end))).toBeNull();
  });

  it("is read out", () => {
    expect(said(end)).toBe("Home to work is running again");
    expect(said(off, end)).toBeNull();
  });

  it("says nothing on the lock screen if alerts are off", () => {
    expect(lockScreenAlerts(run(off, end))).toEqual([]);
  });
});

describe("it's over and they switched", () => {
  it("says their train is running again", () => {
    const after = trip(run(...switched, end));
    expect(after.sooner).toBe(12);
    expect(words.trainRunningAgain(after)).toBe("Your 07:47 train is running again");
    expect(words.arriveSooner(after)).toBe("Arrive 08:13 - 12 min sooner");
    expect(words.trainRunning(after)).toBe("07:47 train is running, arrive 08:13");
  });

  it("never switches them back", () => {
    expect(trip(run(...switched, end)).switched?.id).toBe("replacementBus");
  });

  it("tells them on the lock screen, and opens Your journey", () => {
    const state = run(...switched, end);
    expect(lockScreenAlerts(state)).toMatchObject([
      { good: true, title: "Your 07:47 train is running again", lines: ["Arrive 08:13 - 12 min sooner"] },
    ]);
    expect(currentScreen(runFrom(state, lockScreen, tapAlert)).name).toBe("yourJourney");
  });

  it("is only worth saying if it's over and gets them there sooner", () => {
    const over = trip(run(end));
    expect(minutesSooner(over, { arrives: over.train.arrives + 9 })).toBe(1);
    expect(minutesSooner(over, { arrives: over.train.arrives + 8 })).toBeNull();
    expect(minutesSooner(over, { arrives: over.train.arrives })).toBeNull();
    expect(minutesSooner(trip(initialProposed), { arrives: over.train.arrives + 60 })).toBeNull();
    expect(trip(run(end)).sooner).toBeNull();
  });

  it("is read out", () => {
    expect(said(...switched, end)).toBe("Your 07:47 train is running again. Arrive 08:13 - 12 min sooner");
  });

  it("still lets them switch back", () => {
    const state = run(...switched, end, { type: "switchBack", tripId: "homeToWork" });
    expect(trip(state)).toMatchObject({ switched: null, over: true });
    expect(currentScreen(state).name).toBe("home");
  });
});

describe("it ends while they're paying to switch", () => {
  const paying = [open, pick("bus7"), switchNow] as const;

  it("goes back to the trip's page, so they can't buy a ticket they don't need", () => {
    const before = run(...paying);
    expect(currentScreen(before).name).toBe("checkAndPay");
    const after = runFrom(before, end);
    expect(currentScreen(after)).toMatchObject({ name: "disruption", tripId: "homeToWork" });
    expect(after.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(after.move.count).toBe(before.move.count + 1);
    expect(runFrom(after, { type: "payAndSwitch" }).tickets).toEqual(before.tickets);
  });

  it("closes the page if they've gone to another tab, without moving them", () => {
    const before = run(...paying, { type: "selectTab", tab: "account" });
    const after = runFrom(before, end);
    expect(after.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(currentScreen(after)).toEqual(currentScreen(before));
    expect(after.move).toEqual(before.move);
  });
});

it("comes back after a reload", () => {
  for (const actions of [[change], [change, end], [...switched, end]] as ProposedAction[][]) {
    const state = run(...actions);
    expect(readProposedState(JSON.stringify(state))).toMatchObject({ demo: state.demo, switches: state.switches, stacks: state.stacks });
  }
});

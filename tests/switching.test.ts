import { describe, expect, it } from "vitest";
import { currentScreen, currentStack } from "@/lib/app-state";
import { homeAlerts, journeysToday, myTrips, pickedJourney, waysFor } from "@/lib/my-trips";
import { initialProposed, type ProposedAction, type ProposedState } from "@/lib/proposed-state";
import { initialPrototype, makePrototypeReducer, type Prototype } from "@/lib/prototype";
import { readProposedState } from "@/lib/saved-state";
import * as words from "@/lib/words";

const prototypeReducer = makePrototypeReducer(() => true);
const runFrom = (state: ProposedState, ...actions: ProposedAction[]) =>
  actions.reduce<Prototype>(
    (prototype, action) => prototypeReducer(prototype, { type: "app", action }),
    { ...initialPrototype, version: "proposed", apps: { ...initialPrototype.apps, proposed: state } },
  ).apps.proposed;
const run = (...actions: ProposedAction[]) => runFrom(initialProposed, ...actions);

const open = (tripId = "homeToWork") => ({ type: "openTrip", tripId }) as const;
const pick = (journeyId: string) => ({ type: "pickJourney", journeyId }) as const;
const press = { type: "switchJourney" } as const;
const pay = { type: "payAndSwitch" } as const;
const back = { type: "back" } as const;
const switchBack = (tripId = "homeToWork") => ({ type: "switchBack", tripId }) as const;
const twoTrips = { type: "setSituation", situation: "two" } as const;
const names = (state: ProposedState) => currentStack(state).map(({ name }) => name);
const alerts = (state: ProposedState) => homeAlerts(state).map(({ name }) => name);
const today = (state: ProposedState) => journeysToday(state).map(({ switched }) => switched.service);

const onBus = run(open(), pick("replacementBus"), press);
const checking = run(open(), pick("bus7"), press);
const paid = runFrom(checking, pay);

describe("switching with a ticket that's already valid", () => {
  it("switches straight away and opens Your journey in Plan", () => {
    expect(onBus.tab).toBe("plan");
    expect(names(onBus)).toEqual(["plan", "yourJourney"]);
    expect(today(onBus)).toEqual(["Replacement bus"]);
    expect(onBus.tickets).toEqual(initialProposed.tickets);
  });

  it("takes the alert off Home, but never changes the saved trip", () => {
    expect(alerts(onBus)).toEqual([]);
    expect(onBus.savedTrips).toEqual(initialProposed.savedTrips);
  });

  it("does nothing until a journey is picked", () => {
    const state = run(open());
    expect(runFrom(state, press)).toBe(state);
  });

  it("goes back to Home, and the trip then opens Your journey", () => {
    const home = runFrom(onBus, back);
    expect(names(home)).toEqual(["home"]);
    expect(home.stacks.plan).toEqual([{ name: "plan" }]);
    expect(names(runFrom(home, open()))).toEqual(["plan", "yourJourney"]);
  });

  it("only changes the trip they switched", () => {
    const state = run(twoTrips, open("gym"), pick("replacementBus"), press);
    expect(alerts(state)).toEqual(["Home to work"]);
    expect(today(state)).toEqual(["Replacement bus"]);
    expect(today(runFrom(state, open("homeToWork"), pick("hillLine"), press))).toEqual(["Hill Line train", "Replacement bus"]);
  });

  it("stays on Home even if they delete the saved trip or turn alerts off", () => {
    const deleted = runFrom(onBus, { type: "removeTrip", from: "Northquay", to: "Harbour Central" });
    expect(myTrips(deleted)).toEqual([]);
    expect(today(deleted)).toEqual(["Replacement bus"]);
  });
});

describe("switching when they need a new ticket", () => {
  it("opens Check and pay in Tickets, and hasn't switched yet", () => {
    expect(checking.tab).toBe("tickets");
    expect(names(checking)).toEqual(["tickets", "checkAndPay"]);
    expect(today(checking)).toEqual([]);
    expect(alerts(checking)).toEqual(["Home to work"]);
  });

  it("changes nothing if they go back, and keeps their pick", () => {
    const state = runFrom(checking, back);
    expect(names(state)).toEqual(["plan", "disruption"]);
    expect(pickedJourney(state)?.id).toBe("bus7");
    expect(state.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(state.tickets).toEqual(initialProposed.tickets);
    expect(today(state)).toEqual([]);
  });

  it("can go back even if they've since left the disruption page", () => {
    const state = runFrom(checking, { type: "selectTab", tab: "plan", fresh: true }, { type: "selectTab", tab: "tickets" }, back);
    expect(names(state)).toEqual(["plan", "disruption"]);
    expect(pickedJourney(state)?.id).toBe("bus7");
  });

  it("buys the ticket, then switches and opens Your journey in Plan", () => {
    expect(names(paid)).toEqual(["plan", "yourJourney"]);
    expect(paid.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(paid.tickets[0]).toMatchObject({ type: "Single", route: "Northquay to Harbour Central", lines: ["Bus 7"], active: false });
    expect(today(paid)).toEqual(["Bus 7"]);
    expect(runFrom(paid, pay)).toBe(paid);
  });

  it("forgets the payment page if they switch to something else instead", () => {
    const state = runFrom(checking, { type: "selectTab", tab: "plan" }, pick("hillLine"), press);
    expect(state.stacks.tickets).toEqual([{ name: "tickets" }]);
    expect(today(state)).toEqual(["Hill Line train"]);
  });
});

describe("switching back", () => {
  it("puts the alert back and goes to Home, from either place", () => {
    for (const state of [onBus, runFrom(onBus, back)]) {
      const after = runFrom(state, switchBack());
      expect(names(after)).toEqual(["home"]);
      expect(after.stacks.plan).toEqual([{ name: "plan" }]);
      expect(alerts(after)).toEqual(["Home to work"]);
      expect(today(after)).toEqual([]);
    }
  });

  it("moves focus and reads out what happened, even when they're already on Home", () => {
    const home = runFrom(onBus, back);
    const after = runFrom(home, switchBack());
    expect(after.move.count).toBeGreaterThan(home.move.count);
    expect(after.say?.text).toBe("You’ve switched back to the 07:47 train");
  });

  it("keeps the ticket they bought, and that journey is then valid and listed by the ticket rule", () => {
    const after = runFrom(paid, switchBack());
    expect(after.tickets).toHaveLength(initialProposed.tickets.length + 1);
    const bus7 = waysFor(after, "homeToWork").shown.find(({ id }) => id === "bus7")!;
    expect(bus7.ticket.valid).toBe(true);
    expect(words.switchButton(bus7)).toBe("Switch to the 07:45 bus");
    const again = runFrom(after, open(), pick("bus7"), press);
    expect(names(again)).toEqual(["plan", "yourJourney"]);
    expect(again.tickets).toHaveLength(after.tickets.length);
  });
});

describe("what's kept", () => {
  it("remembers the switch after a reload", () => {
    for (const state of [onBus, checking, paid]) expect(readProposedState(JSON.stringify(state))).toEqual({ ...state, say: null, notice: state.notice });
  });

  it("ignores a saved switch that doesn't exist", () => {
    const wrong = (switches: object) => readProposedState(JSON.stringify({ ...onBus, switches }));
    expect(wrong({ gym: { journeyId: "replacementBus", phase: "start", paid: false } })).toBeNull();
    expect(wrong({ homeToWork: { journeyId: "bus18", phase: "start", paid: false } })).toBeNull();
    // Your journey is open, so there has to be one.
    expect(wrong({})).toBeNull();
  });

  it("starts again with a new situation", () => {
    expect(runFrom(onBus, twoTrips).switches).toEqual({});
    expect(runFrom(onBus, { type: "reset" }).switches).toEqual({});
  });
});

describe("the words in the brief", () => {
  const [bus] = journeysToday(onBus);
  const [bus7] = journeysToday(paid);

  it("has Your journey", () => {
    expect(words.switchedTo(bus.switched)).toBe("You’ve switched to the 07:50 bus for today");
    expect(words.switchedTo(bus7.switched)).toBe("Ticket bought. You’ve switched to the 07:45 Bus 7 for today");
    expect(words.stillHaveTicket(bus7.switched)).toBe("You’ll still have your Bus 7 ticket.");
    expect(words.originalTrain(bus)).toBe("07:47 Coast Line train");
    expect(words.originalArrival(bus)).toBe("Arrive 08:45 - 40 min late");
  });

  it("has Home after switching", () => {
    expect(words.yourJourney(bus.switched)).toBe("Your journey: 07:50 bus");
    expect(words.arrive(bus.switched)).toBe("Arrive 08:25 - 20 min late");
    expect(words.serviceAt(bus.switched)).toBe("07:50 replacement bus");
    expect(words.serviceAt(bus7.switched)).toBe("07:45 Bus 7");
  });

  it("reads out the switch", () => {
    expect(onBus.say?.text).toBe("You’ve switched to the 07:50 bus for today");
    expect(currentScreen(onBus).name).toBe("yourJourney");
  });
});

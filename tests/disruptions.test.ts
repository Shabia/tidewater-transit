import { describe, expect, it } from "vitest";
import { findSituation, situations, type OtherJourney } from "@/data/disruptions";
import { recentTrips, savedTrips, tickets } from "@/data/sample";
import {
  affects,
  findDisruptedTrips,
  isWorthAnotherAlert,
  listRoutes,
  offerJourneys,
  stayOnTrain,
  summariseRoutes,
  whereToAlert,
  type DisruptedTrip,
} from "@/lib/disruptions";
import { initialNotifications, noNeeds, type NotificationSettings } from "@/lib/settings";
import { formatTime, parseTime } from "@/lib/time";

const sample = { savedTrips, recentTrips };
const trips = (id: Parameters<typeof findSituation>[0], phase: "start" | "changed" | "ended" = "start") =>
  findDisruptedTrips({ situation: findSituation(id), phase, ...sample });
const at = parseTime("07:40");
const offer = (trip: DisruptedTrip, options: Partial<Parameters<typeof offerJourneys>[1]> = {}) =>
  offerJourneys(trip, { clock: at, tickets, needs: noNeeds, ...options });
const names = (journeys: { service: string }[]) => journeys.map(({ service }) => service);

/** "Replacement bus 07:50 08:25 35 min 20 late valid step free not confirmed", to read like the tables in the brief. */
const row = (j: ReturnType<typeof offer>["shown"][number]) =>
  [j.service, formatTime(j.departs), formatTime(j.arrives), `${j.arrives - j.departs} min`, `${j.minutesLate} late`, j.ticket.valid ? "valid" : j.ticket.price, j.stepFree].join(" ");
const stayRow = (trip: DisruptedTrip) => {
  const stay = stayOnTrain(trip);
  return [formatTime(stay.departs), formatTime(stay.arrives), `${stay.arrives - stay.departs} min`, `${stay.minutesLate} late`, stay.stepFree].join(" ");
};

describe("the sample data matches the tables in the brief", () => {
  it("has Home to work", () => {
    const [trip] = trips("one");
    expect(stayRow(trip)).toBe("08:27 08:45 18 min 40 late true");
    expect(offer(trip).shown.map(row)).toEqual([
      "Replacement bus 07:50 08:25 35 min 20 late valid false",
      "Hill Line train 08:00 08:30 30 min 25 late valid true",
      "Bus 7 07:45 08:15 30 min 10 late 2.8 true",
    ]);
    expect(trip.update.record).toMatchObject({ reason: "Signal failure", endsAround: parseTime("08:30") });
    expect(trip.update.notInRecord.updatedAt).toBe(parseTime("07:32"));
  });

  it("has Home to work after the end time changes", () => {
    const [trip] = trips("one", "changed");
    expect(stayRow(trip)).toBe("08:57 09:15 18 min 70 late true");
    expect(offer(trip, { clock: parseTime("07:44") }).shown.map(row)).toEqual([
      "Replacement bus 07:50 08:25 35 min 20 late valid false",
      "Hill Line train 08:00 08:30 30 min 25 late valid true",
      "Bus 7 08:00 08:30 30 min 25 late 2.8 true",
    ]);
  });

  it("has Home to work after the disruption ends", () => {
    const [trip] = trips("one", "ended");
    expect(trip.over).toBe(true);
    expect(stayRow(trip)).toBe("07:55 08:13 18 min 8 late true");
    expect(trip.update.nextDepartures.map(formatTime)).toEqual(["07:55", "08:02", "08:17"]);
    expect(offer(trip, { clock: parseTime("07:45") }).shown).toEqual([]);
  });

  it("has Gym and the recent trip", () => {
    const gym = trips("two")[1];
    expect(stayRow(gym)).toBe("08:08 08:14 6 min 15 late true");
    expect(offer(gym).shown.map(row)).toEqual(["Replacement bus 07:50 08:08 18 min 9 late valid false", "Bus 18 07:48 08:05 17 min 6 late 2.8 true"]);
    const [recent] = trips("recent");
    expect(stayRow(recent)).toBe("08:04 08:26 22 min 15 late true");
    expect(offer(recent).shown.map(row)).toEqual(["Replacement bus 07:52 08:20 28 min 9 late valid false", "Bus 33 07:50 08:16 26 min 5 late 2.8 true"]);
  });

  it("has the real leaving times that show when alerts are off", () => {
    expect(trips("one")[0].update.nextDepartures.map(formatTime)).toEqual(["08:27", "08:42", "08:57"]);
  });
});

describe("matching a disruption to someone's trips", () => {
  const record = { lines: ["Coast Line"], stops: ["Northquay", "Harbour Central"], startsAt: 0, endsAround: 0, reason: "Signal failure" };

  it("needs both the line and both stops", () => {
    expect(affects(record, { line: "Coast Line", from: "Northquay", to: "Harbour Central" })).toBe(true);
    expect(affects(record, { line: "Valley Line", from: "Northquay", to: "Harbour Central" })).toBe(false);
    expect(affects(record, { line: "Coast Line", from: "Saltmarsh", to: "Harbour Central" })).toBe(false);
  });

  it.each([
    ["none", []],
    ["one", ["Home to work"]],
    ["two", ["Home to work", "Gym"]],
    ["recent", ["Riverside to Millbrook"]],
    ["others", []],
    ["noRoutes", ["Home to work"]],
    ["twoOneNoRoutes", ["Home to work", "Gym"]],
    ["noStepFree", ["Home to work"]],
    ["later", ["Home to work"]],
  ] as const)("finds the right trips in the situation %s", (id, expected) => {
    expect(trips(id).map(({ name }) => name)).toEqual(expected);
  });

  it("uses the name someone gave their trip, and stops when they delete it", () => {
    const situation = findSituation("one");
    const renamed = savedTrips.map((trip) => ({ ...trip, name: "Office" }));
    expect(findDisruptedTrips({ situation, phase: "start", savedTrips: renamed, recentTrips })[0].name).toBe("Office");
    expect(findDisruptedTrips({ situation, phase: "start", savedTrips: [], recentTrips })).toEqual([]);
  });

  it("counts a trip once when it's both saved and recent", () => {
    const both = findDisruptedTrips({ situation: findSituation("one"), phase: "start", savedTrips, recentTrips: [savedTrips[0]] });
    expect(both).toHaveLength(1);
    expect(both[0]).toMatchObject({ name: "Home to work", saved: true, recent: true });
  });

  it("lists every situation once", () => {
    expect(situations.map(({ title }) => title)).toEqual([
      "No disruption",
      "One saved trip is disrupted",
      "Two saved trips are disrupted",
      "A recent trip is disrupted",
      "Only other routes are disrupted",
      "No alternative routes",
      "Two trips, one with no alternative routes",
      "No step free journeys",
      "The train leaves in more than an hour",
    ]);
  });
});

describe("the journeys offered", () => {
  const [trip] = trips("one");
  const [bus, train, bus7] = trip.update.otherJourneys;
  const withJourneys = (otherJourneys: OtherJourney[]): DisruptedTrip => ({ ...trip, update: { ...trip.update, otherJourneys } });

  it("leaves out journeys that arrive after the late train, but not ones that arrive with it", () => {
    const arriving = (time: string) => ({ ...bus, id: time, service: time, arrives: parseTime(time) });
    expect(names(offer(withJourneys([arriving("08:46"), arriving("08:45")])).shown)).toEqual(["08:45"]);
  });

  it("leaves out journeys that have already left", () => {
    expect(names(offer(trip, { clock: parseTime("07:46") }).shown)).toEqual(["Replacement bus", "Hill Line train"]);
    expect(names(offer(trip, { clock: parseTime("07:45") }).shown)).toContain("Bus 7");
  });

  it("offers no more than three", () => {
    expect(offer(withJourneys([bus, train, bus7, { ...bus7, id: "another", arrives: bus7.arrives + 1 }])).shown).toHaveLength(3);
  });

  it("puts covered journeys first, and the soonest arrival first within each group", () => {
    const later = { ...bus7, id: "later", service: "Later", arrives: bus7.arrives + 5 };
    expect(names(offer(withJourneys([later, bus7, train])).shown)).toEqual(["Hill Line train", "Bus 7", "Later"]);
  });

  it("covers a journey once its ticket has been bought", () => {
    const bought = { id: 9, type: "Single", route: "Northquay to Harbour Central", lines: ["Bus 7"], ends: "", active: false } as const;
    const { shown } = offer(trip, { tickets: [{ ...bought, lines: [...bought.lines] }, ...tickets] });
    expect(names(shown)).toEqual(["Bus 7", "Replacement bus", "Hill Line train"]);
    expect(shown[0].ticket).toEqual({ valid: true });
  });

  it("labels the usual route and the soonest arrival", () => {
    expect(offer(trip).shown.map(({ label }) => label)).toEqual(["Usual route", null, "Arrives first"]);
  });

  it("says a replacement bus arrives first when it does", () => {
    const [changed] = trips("one", "changed");
    expect(offer(changed, { clock: parseTime("07:44") }).shown.map(({ label }) => label)).toEqual(["Arrives first", null, null]);
  });

  it("has no label when there's only one journey", () => {
    expect(offer(withJourneys([bus])).shown[0].label).toBeNull();
  });

  it("offers nothing when there are no alternative routes", () => {
    expect(offer(trips("noRoutes")[0])).toMatchObject({ shown: [], total: 0 });
    const [first, second] = trips("twoOneNoRoutes");
    expect(offer(first).total).toBe(0);
    expect(offer(second).total).toBe(2);
  });
});

describe("travel needs on the disruption page", () => {
  const [trip] = trips("one");

  it("hides journeys that aren't confirmed as step free, and can show them all", () => {
    const needs = { ...noNeeds, stepFree: true };
    const hidden = offer(trip, { needs });
    expect(names(hidden.shown)).toEqual(["Hill Line train", "Bus 7"]);
    expect(hidden).toMatchObject({ total: 3, filtered: true });
    expect(offer(trip, { needs, showAll: true })).toMatchObject({ total: 3, filtered: false });
    expect(offer(trip, { needs, showAll: true }).shown).toHaveLength(3);
  });

  it("can leave none, and still says how many there are", () => {
    const [none] = trips("noStepFree");
    expect(offer(none, { needs: { ...noNeeds, stepFree: true } })).toMatchObject({ shown: [], total: 2, filtered: true });
  });

  it("puts the usual line first, but never above a journey the ticket covers", () => {
    const [bus, train, bus7] = trip.update.otherJourneys;
    const slowBus = { ...bus, arrives: train.arrives + 5 };
    const usualBus7 = { ...bus7, onUsualLine: true };
    const changed = { ...trip, update: { ...trip.update, otherJourneys: [train, slowBus, usualBus7] } };
    expect(names(offer(changed).shown)).toEqual(["Hill Line train", "Replacement bus", "Bus 7"]);
    expect(names(offer(changed, { needs: { ...noNeeds, usualLine: true } }).shown)).toEqual(["Replacement bus", "Hill Line train", "Bus 7"]);
  });

  it("puts fewer changes first, but never above a journey the ticket covers", () => {
    const [bus, train, bus7] = trip.update.otherJourneys;
    const changed = { ...trip, update: { ...trip.update, otherJourneys: [{ ...bus, changes: 1 }, { ...train, changes: 0 }, bus7] } };
    expect(names(offer(changed, { needs: { ...noNeeds, fewerChanges: true } }).shown)).toEqual(["Hill Line train", "Replacement bus", "Bus 7"]);
  });
});

describe("where alerts show", () => {
  const [trip] = trips("one");
  const set = (changes: Partial<NotificationSettings["disruptions"]>) => ({ ...initialNotifications.disruptions, ...changes });
  const where = (changes: Partial<NotificationSettings["disruptions"]> = {}, clock = at, which = trip) => whereToAlert(which, set(changes), clock);
  const [all, none] = [true, false].map((on) => ({ home: on, inApp: on, badge: on, lockScreen: on }));

  it("follows the table for each setting", () => {
    expect(where({ how: "push" })).toEqual(all);
    expect(where({ how: "inApp" })).toEqual({ ...all, lockScreen: false });
    expect(where({ how: "off" })).toEqual(none);
  });

  it("follows the Lock screen and App badge ticks", () => {
    expect(where({ how: "push", lockScreen: false, badge: false })).toEqual({ ...all, lockScreen: false, badge: false });
    expect(where({ how: "inApp", badge: false })).toEqual({ ...all, lockScreen: false, badge: false });
  });

  it("treats a kind of trip that isn't ticked as off", () => {
    expect(where({ saved: false })).toEqual(none);
    expect(where({ recent: false })).toEqual(all);
    const [recent] = trips("recent");
    expect(where({ recent: false }, at, recent)).toEqual(none);
    expect(where({ saved: false }, at, { ...trip, recent: true })).toEqual(all);
  });

  it("counts All disruptions as saved and recent journeys", () => {
    expect(where({ all: true, saved: false, recent: false })).toEqual(all);
  });

  it("shows only Home until the train leaves in the next hour", () => {
    expect(where({}, parseTime("06:46"))).toEqual({ ...none, home: true });
    expect(where({}, parseTime("06:47"))).toEqual(all);
    expect(where({}, findSituation("later").clock)).toEqual({ ...none, home: true });
  });

  it("alerts again when the end time moves by 10 minutes or more", () => {
    expect(isWorthAnotherAlert(parseTime("08:30"), parseTime("08:39"))).toBe(false);
    expect(isWorthAnotherAlert(parseTime("08:30"), parseTime("08:40"))).toBe(true);
    expect(isWorthAnotherAlert(parseTime("08:30"), parseTime("08:20"))).toBe(true);
  });
});

describe("network status", () => {
  const summary = (id: Parameters<typeof findSituation>[0], phase: "start" | "ended" = "start") =>
    summariseRoutes(listRoutes(findSituation(id), phase), trips(id, phase));

  it.each([
    ["none", "All lines and routes", "none"],
    ["one", "3 of 14 routes affected, 1 yours", "yours"],
    ["two", "4 of 14 routes affected, 2 yours", "yours"],
    ["recent", "3 of 14 routes affected, 1 yours", "yours"],
    ["others", "2 of 14 routes affected", "others"],
  ] as const)("sums up the situation %s", (id, text, level) => {
    expect(summary(id)).toEqual({ text, level });
  });

  it("goes back to other routes only when the disruption ends", () => {
    expect(summary("one", "ended")).toEqual({ text: "2 of 14 routes affected", level: "others" });
  });

  it("lists what's wrong on each line", () => {
    const issues = listRoutes(findSituation("two"), "start").filter(({ issue }) => issue);
    expect(issues.map(({ name, issue }) => `${name}: ${issue}`)).toEqual([
      "Bus 3: Diversion. Roadworks.",
      "Bus 21: Some journeys cancelled. Staff shortage.",
      "Coast Line: Delays. Signal failure.",
      "Valley Line: Delays. Broken down train.",
    ]);
    expect(listRoutes(findSituation("none"), "start").every(({ issue }) => !issue)).toBe(true);
  });
});

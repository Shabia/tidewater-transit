import { describe, expect, it } from "vitest";
import { stops } from "@/data/network";
import { findJourneys } from "@/lib/find-journeys";
import { formatTime, NOW } from "@/lib/time";

const departures = (from: string, to: string, after = NOW) =>
  findJourneys(from, to, after).map((journey) => formatTime(journey.departs));

describe("findJourneys", () => {
  it("finds direct journeys: Home to work leaves at 07:47, 08:02 and 08:17", () => {
    expect(departures("Northquay", "Harbour Central").slice(0, 3)).toEqual(["07:47", "08:02", "08:17"]);
    const [first] = findJourneys("Northquay", "Harbour Central", NOW);
    expect(first.legs).toHaveLength(1);
    expect(first.legs[0]).toMatchObject({ line: "Coast Line", stopCount: 3 });
    expect(formatTime(first.arrives)).toBe("08:05");
  });

  it("works in the opposite direction", () => {
    const [first] = findJourneys("Harbour Central", "Northquay", NOW);
    expect(first.legs[0].line).toBe("Coast Line");
    expect(first.arrives - first.departs).toBe(18);
  });

  it("finds journeys with one change and leaves at least four minutes to connect", () => {
    const [first] = findJourneys("Northquay", "University", NOW);
    expect(first.legs).toHaveLength(2);
    expect(first.legs[0].to).toBe(first.legs[1].from);
    expect(first.legs[1].departs - first.legs[0].arrives).toBeGreaterThanOrEqual(4);
  });

  it("never returns a journey that leaves before the time asked for", () => {
    for (const from of stops)
      for (const to of stops) {
        if (from === to) continue;
        for (const journey of findJourneys(from, to, NOW)) expect(journey.departs).toBeGreaterThanOrEqual(NOW);
      }
  });

  it("returns between one and six journeys for every pair of stops, earliest first", () => {
    for (const from of stops)
      for (const to of stops) {
        if (from === to) continue;
        const found = findJourneys(from, to, NOW).map((journey) => journey.departs);
        expect(found.length, `${from} to ${to}`).toBeGreaterThan(0);
        expect(found.length).toBeLessThanOrEqual(6);
        expect(found).toEqual([...found].sort((a, b) => a - b));
      }
  });

  it("returns nothing when there are no more journeys that day", () => {
    expect(findJourneys("Northquay", "Harbour Central", 23 * 60 + 58)).toEqual([]);
  });

  it("returns nothing when both stops are the same", () => {
    expect(findJourneys("Northquay", "Northquay", NOW)).toEqual([]);
  });
});

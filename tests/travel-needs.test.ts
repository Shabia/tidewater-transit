import { describe, expect, it } from "vitest";
import { findJourneys } from "@/lib/find-journeys";
import { noNeeds } from "@/lib/settings";
import { NOW } from "@/lib/time";
import { applyNeeds } from "@/lib/travel-needs";

const plan = (from: string, to: string, needs = {}) => applyNeeds(findJourneys(from, to, NOW), { ...noNeeds, ...needs });
const changes = ({ shown }: ReturnType<typeof plan>) => shown.map(({ legs }) => legs.length - 1);

describe("travel needs when planning", () => {
  it("changes nothing when none are chosen", () => {
    const journeys = findJourneys("Harbour Central", "Fenwick Park", NOW);
    expect(applyNeeds(journeys, noNeeds)).toEqual({ shown: journeys, total: journeys.length, filtered: false });
  });

  it("hides journeys with a part that isn't confirmed as step free", () => {
    const { shown, total, filtered } = plan("Riverside", "Eastgate", { stepFree: true });
    expect(filtered).toBe(true);
    expect(shown.length).toBeLessThan(total);
    expect(shown.flatMap(({ legs }) => legs.map(({ line }) => line))).not.toContain("Bus 40");
    expect(plan("Saltmarsh", "Riverside", { stepFree: true }).total).toBeGreaterThan(0);
  });

  it("puts fewer changes first and keeps the time order within that", () => {
    const before = plan("Harbour Central", "Fenwick Park");
    expect(changes(before)).not.toEqual(changes(before).toSorted());
    const after = plan("Harbour Central", "Fenwick Park", { fewerChanges: true });
    expect(changes(after)).toEqual(changes(before).toSorted());
    const direct = after.shown.filter(({ legs }) => legs.length === 1).map(({ departs }) => departs);
    expect(direct).toEqual(direct.toSorted((a, b) => a - b));
  });

  it("puts journeys on the usual line first", () => {
    const usesCoast = plan("Harbour Central", "Eastgate", { usualLine: true }).shown.map(({ legs }) => legs.some(({ line }) => line === "Coast Line"));
    expect(new Set(usesCoast).size).toBe(2);
    expect(usesCoast).toEqual(usesCoast.toSorted((a, b) => Number(b) - Number(a)));
  });
});

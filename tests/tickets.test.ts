import { describe, expect, it } from "vitest";
import { findJourneys } from "@/lib/find-journeys";
import { ticketOptions } from "@/lib/tickets";
import { NOW } from "@/lib/time";

describe("ticketOptions", () => {
  it("prices the first journey when none has been chosen", () => {
    const options = ticketOptions({ from: "Northquay", to: "Harbour Central", journey: null });
    expect(options.map(({ type, price }) => [type, price])).toEqual([
      ["Single", 3],
      ["Day ticket", 7.2],
      ["Monthly pass", 84],
    ]);
    expect(options[0].covers).toBe("Valid for one journey on Coast Line");
  });

  it("covers the lines of the journey chosen, not the first one", () => {
    const journeys = findJourneys("Fenwick Park", "University", NOW);
    const chosen = journeys.find((journey) => journey.legs.length === 2)!;
    expect(journeys[0].legs[0].line).toBe("Bus 12");
    const options = ticketOptions({ from: "Fenwick Park", to: "University", journey: chosen });
    expect(options[2].lines).toEqual(["Coast Line", "Valley Line"]);
    expect(options[2].price).toBe(168);
  });

  it("sells nothing between a stop and itself", () => {
    expect(ticketOptions({ from: "Northquay", to: "Northquay", journey: null })).toEqual([]);
  });
});

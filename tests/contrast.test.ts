import { describe, expect, it } from "vitest";
import { checkContrast, contrast } from "@/theme/contrast";

describe("contrast", () => {
  it("is measured the way WCAG defines it", () => {
    expect(contrast("#000000", "#ffffff")).toBe(21);
    expect(contrast("#ffffff", "#767676")).toBeCloseTo(4.54, 2);
  });

  it.each(checkContrast())("$what: $on", ({ ratio, needs }) => {
    expect(ratio).toBeGreaterThanOrEqual(needs);
  });
});

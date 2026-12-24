import { describe, expect, it } from "vitest";
import { tokens } from "@/theme/tokens";

const { color } = tokens;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

const backgrounds = { surface: color.surface, background: color.background, tint: color.tint, page: color.page };

describe("contrast", () => {
  for (const [name, background] of Object.entries(backgrounds)) {
    it.each(["text", "textSecondary", "primary", "primaryDark", "error"] as const)(`%s can be read on ${name}`, (text) => {
      expect(contrast(color[text], background)).toBeGreaterThanOrEqual(4.5);
    });

    it.each(["controlBorder", "accentBorder", "focus"] as const)(`%s can be seen on ${name}`, (edge) => {
      expect(contrast(color[edge], background)).toBeGreaterThanOrEqual(3);
    });
  }

  it("text can be read on buttons and confirmations", () => {
    expect(contrast(color.onPrimary, color.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color.onPrimary, color.primaryDark)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color.onPrimary, color.text)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(color.ribbon)("the greeting can be read if large text wraps over ribbon colour %s", (ribbon) => {
    expect(contrast(color.text, ribbon)).toBeGreaterThanOrEqual(4.5);
  });
});

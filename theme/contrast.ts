import { tokens } from "./tokens";

const { color, ribbon } = tokens;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** How far apart two colours are, from 1 to 21, measured the way WCAG defines it. */
export function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/** WCAG 2.2 AA: 4.5 to 1 for text (1.4.3), 3 to 1 for controls and focus rings (1.4.11). */
const TEXT = 4.5;
const CONTROL = 3;

/** Every pair of colours the kit puts together, and the contrast each one needs. */
export function checkContrast() {
  const behind = { cards: color.surface, screens: color.background, tints: color.tint };
  const onAll = (what: string, value: string, needs: number) =>
    Object.entries(behind).map(([on, under]) => ({ what, on, ratio: contrast(value, under), needs }));
  return [
    ...onAll("Text", color.text, TEXT),
    ...onAll("Supporting text", color.textSecondary, TEXT),
    ...onAll("Links and icons", color.primary, TEXT),
    ...onAll("Errors", color.error, TEXT),
    { what: "Button text", on: "buttons", ratio: contrast(color.onPrimary, color.primary), needs: TEXT },
    { what: "Button text", on: "buttons being pointed at", ratio: contrast(color.onPrimary, color.primaryDark), needs: TEXT },
    { what: "Confirmation text and focus ring", on: "confirmations", ratio: contrast(color.onPrimary, color.text), needs: TEXT },
    ...ribbon.map(({ fill: under }) => ({ what: "Greeting and clock", on: `ribbon colour ${under}`, ratio: contrast(color.text, under), needs: TEXT })),
    ...onAll("Field and radio edges", color.controlBorder, CONTROL),
    ...onAll("Outlined button edges", color.accentBorder, CONTROL),
    ...onAll("Focus ring", color.focus, CONTROL),
    ...onAll("Focus ring on buttons and fields", color.primary, CONTROL),
  ];
}

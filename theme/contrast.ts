import { tokens } from "./tokens";

const { color, disruption, phone, ribbon } = tokens;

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
    { what: "Text", on: "alerts", ratio: contrast(color.text, disruption.alertPanel), needs: TEXT },
    { what: "Supporting text", on: "alerts", ratio: contrast(color.textSecondary, disruption.alertPanel), needs: TEXT },
    { what: "Red text and icons", on: "alerts", ratio: contrast(color.error, disruption.alertPanel), needs: TEXT },
    { what: "Number on a tab", on: "red", ratio: contrast(color.onPrimary, color.error), needs: TEXT },
    { what: "Network status icon", on: "red tint", ratio: contrast(color.error, disruption.alertTint), needs: CONTROL },
    { what: "Network status icon", on: "orange tint", ratio: contrast(disruption.cautionText, disruption.caution), needs: CONTROL },
    { what: "Button text", on: "orange buttons", ratio: contrast(disruption.actionText, disruption.action), needs: TEXT },
    { what: "Button text", on: "orange buttons being pointed at", ratio: contrast(disruption.actionText, disruption.actionPointed), needs: TEXT },
    { what: "Orange button edges", on: "alerts", ratio: contrast(disruption.actionEdge, disruption.alertPanel), needs: CONTROL },
    { what: "Orange button edges", on: "cards", ratio: contrast(disruption.actionEdge, color.surface), needs: CONTROL },
    { what: "Focus ring", on: "alerts", ratio: contrast(color.focus, disruption.alertPanel), needs: CONTROL },
    { what: "White text", on: "the top of the lock screen", ratio: contrast(phone.lockText, phone.lockTop), needs: TEXT },
    { what: "White text", on: "the middle of the lock screen", ratio: contrast(phone.lockText, phone.lockMiddle), needs: TEXT },
    { what: "App names", on: "the phone’s home screen", ratio: contrast(color.text, phone.home), needs: TEXT },
    { what: "Ticket valid", on: "its label", ratio: contrast(disruption.goodText, disruption.good), needs: TEXT },
    { what: "New ticket", on: "its label", ratio: contrast(disruption.cautionText, disruption.caution), needs: TEXT },
    ...onAll("Field and radio edges", color.controlBorder, CONTROL),
    ...onAll("Outlined button edges", color.accentBorder, CONTROL),
    ...onAll("Focus ring", color.focus, CONTROL),
    ...onAll("Focus ring on buttons and fields", color.primary, CONTROL),
  ];
}

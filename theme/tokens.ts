/**
 * The design values the app uses, taken from the look Shabia chose: white space, navy text,
 * one violet, hairline edges and a single flowing gradient. To change the look, start here.
 */
export const tokens = {
  color: {
    primary: "#533afd",
    primaryDark: "#4128d4",
    onPrimary: "#ffffff",
    text: "#061b31",
    textSecondary: "#50607a",
    error: "#c0123c",
    surface: "#ffffff",
    background: "#f9fafe",
    /** Behind small icons and anything being pointed at. */
    tint: "#f3f4ff",
    /** Separates things. Too light to be the only sign that something can be tapped. */
    hairline: "#e2e7f0",
    /** Edges of fields and radio buttons, at least 3 to 1. */
    controlBorder: "#7d89a3",
    /** Edges of outlined buttons and shortcuts, at least 3 to 1. */
    accentBorder: "#7f78fb",
    focus: "#7f78fb",
    /** Around the phone frame, so not part of the app. */
    page: "#f9fafe",
    frame: "#000000",
    /** The gradient, in order along the ribbon. Only on Home and on a ticket. */
    ribbon: ["#bcd6ff", "#c9a8f7", "#ff9fe6", "#fd6f9b", "#ff8a2a", "#ffc168"],
  },
  /** One step of spacing, in pixels. */
  spacing: 8,
  radius: { control: 4, card: 6 },
  shadow: "0 1px 2px rgba(6, 27, 49, 0.05), 0 10px 24px -12px rgba(6, 27, 49, 0.18)",
  /** Smallest size of anything you can tap, in pixels. */
  touchTarget: 48,
} as const;

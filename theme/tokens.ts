/**
 * The design values the app uses. The look is called Harbour: deep sea green, flat cards,
 * and waves with a buoy on Home and on a ticket. To change the look, start here.
 */
export const tokens = {
  color: {
    primary: "#00666a",
    primaryDark: "#004c50",
    onPrimary: "#ffffff",
    text: "#10292b",
    textSecondary: "#486164",
    error: "#b3261e",
    /** Words on something that can't be used now. */
    unavailable: "#7d9294",
    surface: "#ffffff",
    background: "#f3f9f8",
    /** Behind small icons and anything being pointed at. */
    tint: "#e0f1ef",
    /** Separates things. Too light to be the only sign that something can be tapped. */
    hairline: "#cfe0de",
    /** Edges of fields and radio buttons, at least 3 to 1. */
    controlBorder: "#6b8788",
    /** Edges of outlined buttons and shortcuts, at least 3 to 1. */
    accentBorder: "#3a8f92",
    focus: "#00666a",
    /** Around the phone frame, so not part of the app. */
    page: "#f3f9f8",
    frame: "#000000",
  },
  /** Every colour that's only about disruptions, so they can all be changed here. */
  disruption: {
    /** The alert on Home, inside the app and on the disruption page. Its icon is the error red. */
    alertPanel: "#fdeceb",
    alertEdge: "#efc4c1",
    /** Behind the Network status icon, when one of their routes is affected. */
    alertTint: "#fbd5d2",
    /** See other ways, and the Switch button. */
    action: "#ff9f43",
    actionEdge: "#9a4d00",
    actionText: "#10292b",
    actionPointed: "#ffb469",
    /** Ticket valid, and Running again. */
    good: "#bfe7de",
    goodText: "#004c50",
    /** New ticket, and the Network status icon when only other routes are affected. */
    caution: "#ffe2c4",
    cautionText: "#9a4d00",
  },
  /** The lock screen and the phone's home screen, outside the app. */
  phone: {
    lockTop: "#0c3b3d",
    lockMiddle: "#00666a",
    lockBottom: "#2b8a86",
    lockText: "#ffffff",
    /** The edge of an alert that's behind another one. */
    alertBehind: "#b9d3d1",
    home: "#eef1f3",
    icon: { sky: "#00666a", farWave: "#7accc2", nearWave: "#bfe7de", buoy: "#ff9f43" },
    otherApps: {
      Calendar: "#d9dde3",
      Photos: "#c9d3dd",
      Maps: "#d3dccf",
      Music: "#dcd3dc",
      Notes: "#e3ddcb",
      Weather: "#cbd9e3",
      Mail: "#d5d8dd",
    },
  },
  /** The band of colour, as flat shapes in a space 390 wide and 180 tall. `line` draws a line that wide instead of filling. */
  ribbon: [
    { d: "M96 0C150 54 214 18 268 58S350 106 390 98V0Z", fill: "#bfe5df" },
    { d: "M196 0C232 38 280 8 316 38S366 72 390 64V0Z", fill: "#79cbc2" },
    { d: "M268 58h.01", fill: "#ff9f45", line: 22 },
  ] as readonly { d: string; fill: string; line?: number }[],
  /** One step of spacing, in pixels. */
  spacing: 8,
  radius: { control: 4, card: 6, pill: 20 },
  /** Smallest size of anything you can tap, in pixels. */
  touchTarget: 48,
} as const;

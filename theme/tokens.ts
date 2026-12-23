/**
 * The design values the app uses. All are Material UI's own, except where a
 * comment says otherwise. To change kit, start here and in `components/ui`.
 */
export const tokens = {
  color: {
    // Material blue 800 and 900. The kit's default, blue 700, is below 4.5 to 1 on the grey background.
    primary: "#1565c0",
    primaryDark: "#0d47a1",
    onPrimary: "#ffffff",
    background: "#f5f5f5",
    surface: "#ffffff",
    text: "rgba(0, 0, 0, 0.87)",
    textSecondary: "rgba(0, 0, 0, 0.6)",
    error: "#c62828",
    // Darker than the kit's default borders, which are below 3 to 1.
    controlBorder: "#808080",
    divider: "rgba(0, 0, 0, 0.12)",
    // Around the phone frame, so not part of the app.
    page: "#eeeeee",
    frame: "#212121",
  },
  /** One step of spacing, in pixels. */
  spacing: 8,
  radius: 4,
  /** Smallest size of anything you can tap, in pixels. */
  touchTarget: 48,
} as const;

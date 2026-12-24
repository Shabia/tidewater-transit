import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";

const { color, radius, spacing, touchTarget } = tokens;

/** The two halves of the pill that switches versions, and the taller area around each one that can be pressed. */
const toggle = { height: 32, target: 44 };

// The usual green ring is below 3 to 1 on the dark bar. Both classes are needed to win over the kit's own ring.
const focusOnDark = { "& .MuiButtonBase-root.Mui-focusVisible": { outlineColor: "currentColor" } };

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: color.primary, dark: color.primaryDark, contrastText: color.onPrimary },
    error: { main: color.error },
    text: { primary: color.text, secondary: color.textSecondary, disabled: color.unavailable },
    background: { default: color.background, paper: color.surface },
    divider: color.hairline,
    action: { hover: color.tint, active: color.textSecondary },
  },
  shape: { borderRadius: radius.control },
  spacing,
  typography: {
    fontFamily: "var(--font-hanken), Helvetica, Arial, sans-serif",
    fontWeightMedium: 500,
    // Large text is set a little closer than small text.
    h4: { fontSize: "2rem", fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.015em" },
    h5: { fontSize: "1.5rem", fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.01em" },
    h6: { fontSize: "1.125rem", fontWeight: 500, lineHeight: 1.35, letterSpacing: "-0.01em" },
    subtitle1: { fontSize: "1.0625rem", fontWeight: 500, lineHeight: 1.4, letterSpacing: "-0.005em" },
    body1: { fontSize: "1rem", lineHeight: 1.5, letterSpacing: 0 },
    body2: { fontSize: "0.875rem", lineHeight: 1.5, letterSpacing: 0 },
    button: { fontSize: "1rem", fontWeight: 500, letterSpacing: 0, textTransform: "none" },
  },
  focusVisible: { outlineWidth: 3 },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: touchTarget,
          variants: [
            {
              props: { variant: "outlined" },
              style: { borderColor: color.accentBorder, backgroundColor: color.surface, "&:hover": { backgroundColor: color.tint } },
            },
          ],
        },
        // Small, and tucked in close, so it reads as part of the words.
        endIcon: { marginLeft: spacing / 4, "& > svg": { fontSize: "1.25rem" } },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: touchTarget, minHeight: touchTarget, borderRadius: radius.control } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          minHeight: toggle.height,
          padding: `${spacing / 2}px ${spacing * 1.5}px`,
          border: 0,
          borderRadius: radius.pill,
          fontSize: "0.8125rem",
          lineHeight: 1.25,
          // Looks small, but can be pressed anywhere in the taller target.
          "&::after": { content: '""', position: "absolute", inset: `${-(toggle.target - toggle.height) / 2}px 0` },
          color: color.primary,
          "&:hover": { backgroundColor: color.tint },
          "&.Mui-selected, &.Mui-selected:hover": { color: color.onPrimary, backgroundColor: color.primary },
          // Keeps the ring in front of the other half.
          "&.Mui-focusVisible": { zIndex: 1 },
        },
      },
    },
    MuiListItemButton: { styleOverrides: { root: { minHeight: 64 } } },
    MuiListItemText: { styleOverrides: { primary: { fontWeight: 500 } } },
    // Labels sit above their field instead of on its edge.
    MuiInputLabel: {
      styleOverrides: {
        root: {
          position: "static",
          transform: "none",
          marginBottom: spacing * 0.75,
          fontSize: "0.875rem",
          fontWeight: 500,
          lineHeight: 1.5,
          color: color.text,
          whiteSpace: "normal",
          "&.Mui-focused": { color: color.text },
          "&.MuiInputLabel-shrink": { transform: "none", maxWidth: "none" },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: color.surface,
          // The same ring as everything else. The kit only thickens the edge, which is easy to miss, most of all in red.
          "&.Mui-focused": { outline: `3px solid ${color.primary}`, outlineOffset: 2 },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 1 },
        },
        input: { height: "1.5em", padding: `${spacing * 1.5}px ${spacing * 1.75}px` },
        notchedOutline: { top: 0, borderColor: color.controlBorder, "& legend": { display: "none" } },
      },
    },
    MuiRadio: { styleOverrides: { root: { color: color.controlBorder } } },
    MuiCheckbox: { styleOverrides: { root: { color: color.controlBorder } } },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: radius.control,
          "&:not(.MuiChip-clickable)": {
            height: "auto",
            minHeight: 26,
            color: color.text,
            backgroundColor: color.tint,
            border: `1px solid ${color.hairline}`,
            fontSize: "0.875rem",
            "& .MuiChip-icon": { color: color.primary },
          },
          variants: [
            {
              props: { clickable: true },
              style: {
                minHeight: touchTarget,
                height: "auto",
                borderColor: color.accentBorder,
                backgroundColor: color.surface,
                fontSize: "1rem",
                fontWeight: 500,
                paddingInline: spacing / 2,
                // Long names wrap instead of being cut off.
                "& .MuiChip-label": { whiteSpace: "normal", paddingBlock: spacing / 2, textAlign: "left" },
              },
            },
          ],
        },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { fontSize: "0.875rem", marginInline: 0 } } },
    MuiSnackbarContent: {
      styleOverrides: { root: { flexWrap: "nowrap", color: color.onPrimary, backgroundColor: color.text, ...focusOnDark } },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderRadius: radius.card, borderColor: color.hairline } },
    },
    MuiTabs: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${color.hairline}` },
        // The kit cuts off a focus ring drawn outside the tab.
        indicator: { backgroundColor: color.primary },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minWidth: 0,
          minHeight: touchTarget,
          paddingInline: spacing / 2,
          lineHeight: 1.25,
          color: color.textSecondary,
          // Weight as well as colour, so the selected tab isn't shown by colour alone.
          "&.Mui-selected": { color: color.text, fontWeight: 600 },
          "&.Mui-focusVisible": { outlineOffset: -3 },
        },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: { root: { height: "auto", minHeight: 64, flexShrink: 0, borderTop: `1px solid ${color.hairline}` } },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: { minWidth: 0, padding: `${spacing}px 0`, color: color.textSecondary },
        // The kit makes the selected label bigger, which pushes "Account" off the side at 200% text.
        label: { fontWeight: 500, letterSpacing: "-0.01em", "&.Mui-selected": { fontSize: "0.75rem", fontWeight: 700 } },
      },
    },
  },
});

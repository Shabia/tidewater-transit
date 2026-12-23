import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";

const { color, radius, spacing, touchTarget } = tokens;

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: color.primary, dark: color.primaryDark, contrastText: color.onPrimary },
    error: { main: color.error },
    text: { primary: color.text, secondary: color.textSecondary },
    background: { default: color.background, paper: color.surface },
    divider: color.divider,
  },
  shape: { borderRadius: radius },
  spacing,
  typography: {
    fontFamily: "var(--font-roboto), Roboto, Helvetica, Arial, sans-serif",
    button: { textTransform: "none", fontSize: "1rem" },
  },
  focusVisible: { outlineWidth: 3 },
  components: {
    MuiAppBar: {
      styleOverrides: {
        // The usual blue focus ring can't be seen on the blue bar.
        root: { "& :focus-visible, & .Mui-focusVisible": { outlineColor: "currentColor" } },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: touchTarget,
          // The kit's outlined buttons have a half-strength border, which is below 3 to 1.
          variants: [{ props: { variant: "outlined" }, style: { borderColor: color.primary } }],
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { minWidth: touchTarget, minHeight: touchTarget } } },
    MuiListItemButton: { styleOverrides: { root: { minHeight: 56 } } },
    MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: color.controlBorder } } },
    MuiChip: {
      styleOverrides: {
        root: {
          variants: [
            {
              props: { clickable: true },
              style: {
                minHeight: touchTarget,
                height: "auto",
                borderRadius: touchTarget / 2,
                borderColor: color.primary,
                fontSize: "0.875rem",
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
      styleOverrides: { root: { flexWrap: "nowrap", "& :focus-visible, & .Mui-focusVisible": { outlineColor: "currentColor" } } },
    },
    MuiCard: { defaultProps: { variant: "outlined" }, styleOverrides: { root: { borderColor: color.controlBorder } } },
    MuiBottomNavigation: {
      styleOverrides: { root: { height: "auto", minHeight: 64, flexShrink: 0, borderTop: `1px solid ${color.divider}` } },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: { minWidth: 0, padding: `${spacing}px 0` },
        // Weight as well as colour, so the selected tab isn't shown by colour alone.
        label: { "&.Mui-selected": { fontWeight: 700 } },
      },
    },
  },
});

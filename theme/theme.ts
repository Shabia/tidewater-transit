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
    MuiButton: { styleOverrides: { root: { minHeight: touchTarget } } },
    MuiIconButton: { styleOverrides: { root: { minWidth: touchTarget, minHeight: touchTarget } } },
    MuiListItemButton: { styleOverrides: { root: { minHeight: 56 } } },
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

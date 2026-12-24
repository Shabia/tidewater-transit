"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import GlobalStyles from "@mui/material/GlobalStyles";
import { ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";
import { theme } from "@/theme/theme";
import { tokens } from "@/theme/tokens";

const globalStyles = (
  <GlobalStyles
    styles={{
      ":root": {
        "--color-primary": tokens.color.primary,
        "--color-text": tokens.color.text,
        "--color-text-secondary": tokens.color.textSecondary,
        "--color-error": tokens.color.error,
        "--color-tint": tokens.color.tint,
        "--color-surface": tokens.color.surface,
        "--color-hairline": tokens.color.hairline,
        "--color-background": tokens.color.background,
        "--color-page": tokens.color.page,
        "--color-frame": tokens.color.frame,
        "--lock-top": tokens.phone.lockTop,
        "--lock-middle": tokens.phone.lockMiddle,
        "--lock-bottom": tokens.phone.lockBottom,
        "--lock-text": tokens.phone.lockText,
        "--lock-alert-behind": tokens.phone.alertBehind,
        "--phone-home": tokens.phone.home,
        "--space": `${tokens.spacing}px`,
      },
      ":focus-visible": { outline: `3px solid ${tokens.color.focus}`, outlineOffset: 2 },
      "@media (prefers-reduced-motion: reduce)": {
        "*, *::before, *::after": { animation: "none !important", transition: "none !important" },
      },
    }}
  />
);

export function KitProvider({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {globalStyles}
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}

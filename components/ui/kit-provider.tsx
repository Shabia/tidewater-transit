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
        "--color-surface": tokens.color.surface,
        "--color-hairline": tokens.color.hairline,
        "--color-background": tokens.color.background,
        "--color-page": tokens.color.page,
        "--color-frame": tokens.color.frame,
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

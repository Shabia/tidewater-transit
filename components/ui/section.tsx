import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** A titled part of a screen. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section">
      <Typography variant="h6" component="h2" sx={{ pt: 1, pb: 1.5 }}>
        {title}
      </Typography>
      <Stack spacing={1.5}>{children}</Stack>
    </Box>
  );
}

/** Something fixed to the bottom of the screen, above the tabs. On a very short screen it comes after everything else instead. */
export const ActionBar = ({ children }: { children: ReactNode }) => (
  <Box sx={{ flexShrink: 0, px: 2, py: 1.5, borderTop: 1, borderColor: "divider", bgcolor: "background.paper" }}>{children}</Box>
);

/** Something above the body of a screen, such as an alert. */
export const TopOfScreen = ({ children }: { children: ReactNode }) => <Box sx={{ px: 2, pt: 2 }}>{children}</Box>;

/** The padded body of a screen. */
export function ScreenBody({ children }: { children: ReactNode }) {
  return (
    <Stack spacing={2} sx={{ px: 2, pt: 2, pb: 3 }}>
      {children}
    </Stack>
  );
}

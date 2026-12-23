import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** A titled part of a screen, with an optional action beside the title. */
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Box component="section">
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", minHeight: 48 }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        {/* Lines the action's text up with the edge of the content below. */}
        {action && <Box sx={{ mr: -1 }}>{action}</Box>}
      </Stack>
      <Stack spacing={1}>{children}</Stack>
    </Box>
  );
}

/** The padded body of a screen. */
export function ScreenBody({ children }: { children: ReactNode }) {
  return (
    <Stack spacing={2} sx={{ px: 2, pt: 2, pb: 3 }}>
      {children}
    </Stack>
  );
}

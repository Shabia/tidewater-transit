import Box from "@mui/material/Box";
import MuiCard from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import type { ReactNode } from "react";

/** Things side by side. The first grows to fill the space. */
export function Beside({ children, end }: { children: ReactNode; end: ReactNode }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
      {end}
    </Stack>
  );
}

/** Two equal columns, or one when there isn't room, such as with large text. */
export function Columns({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fit, minmax(min(9rem, 100%), 1fr))" }}>
      {children}
    </Box>
  );
}

/** Closely related things, stacked. */
export function Group({ children, gap = 1 }: { children: ReactNode; gap?: 0 | 1 | 2 }) {
  return <Stack spacing={gap}>{children}</Stack>;
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <MuiCard>
      <CardContent sx={{ "&:last-child": { pb: 2 } }}>{children}</CardContent>
    </MuiCard>
  );
}

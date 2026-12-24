import Box from "@mui/material/Box";
import MuiCard from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import type { ReactNode } from "react";
import { Ribbon } from "./ribbon";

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
export function Group({ children, gap = 1 }: { children: ReactNode; gap?: 0 | 1 | 1.5 | 2 }) {
  return (
    <Stack useFlexGap spacing={gap}>
      {children}
    </Stack>
  );
}

/** `ribbon` puts a band of colour along the top. Only for a ticket. */
export function Card({ children, ribbon = false }: { children: ReactNode; ribbon?: boolean }) {
  return (
    <MuiCard>
      {ribbon && (
        <Box sx={{ position: "relative", height: 96 }}>
          <Ribbon />
        </Box>
      )}
      <CardContent sx={{ "&:last-child": { pb: 2 } }}>{children}</CardContent>
    </MuiCard>
  );
}

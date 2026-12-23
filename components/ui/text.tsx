import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export function Text({ children, secondary = false }: { children: ReactNode; secondary?: boolean }) {
  return (
    <Typography variant="body1" color={secondary ? "textSecondary" : "textPrimary"}>
      {children}
    </Typography>
  );
}

import MuiCard from "@mui/material/Card";
import MuiIconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { Icon } from "./icon";

type StatusCardProps = {
  name: string;
  detail: string;
  /** The main fact, such as how late it is. */
  status: string;
  late?: boolean;
  onOpen: () => void;
  children?: ReactNode;
};

/**
 * A trip with its own button inside. The whole card opens the trip, but it's the arrow that's the real button,
 * because a button can't go inside another one. Buttons in `children` sit in front of it.
 */
export function StatusCard({ name, detail, status, late = false, onOpen, children }: StatusCardProps) {
  return (
    <MuiCard sx={{ position: "relative", display: "flex", alignItems: "center", gap: 0.5, pl: 2, pr: 0.5, py: 1.75 }}>
      <Stack useFlexGap sx={{ flex: 1, minWidth: 0, gap: 0.25 }}>
        <Typography variant="subtitle1" component="h3">
          {name}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {detail}
        </Typography>
        <Typography variant="subtitle1" component="p" color={late ? "error" : "textPrimary"} sx={{ mt: 0.75, fontWeight: 600 }}>
          {status}
        </Typography>
        {children}
      </Stack>
      <MuiIconButton
        color="primary"
        aria-label={`Open ${name}`}
        onClick={onOpen}
        sx={{ position: "static", "&::after": { content: '""', position: "absolute", inset: 0 }, "&:hover": { bgcolor: "transparent" } }}
      >
        <Icon name="forward" />
      </MuiIconButton>
    </MuiCard>
  );
}

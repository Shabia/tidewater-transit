import Box from "@mui/material/Box";
import MuiCard from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { tokens } from "@/theme/tokens";
import { Icon, type IconName } from "./icon";
import { IconButton } from "./icon-button";

const { alertPanel, alertEdge } = tokens.disruption;

const tones = {
  alert: { bgcolor: alertPanel, borderColor: alertEdge, iconColor: "error.main" },
  good: { bgcolor: tokens.color.tint, borderColor: "primary.main", iconColor: "primary.main" },
  plain: { bgcolor: "background.paper", borderColor: "divider", iconColor: "primary.main" },
};

type MessagePanelProps = {
  tone: keyof typeof tones;
  icon: IconName;
  title: string;
  /** What a screen reader calls this part of the page. */
  label?: string;
  children?: ReactNode;
  onClose?: () => void;
  closeLabel?: string;
};

/** A message that stays on the page until something changes, with a button in it if there's something to do. */
export function MessagePanel({ tone, icon, title, label, children, onClose, closeLabel = "Close" }: MessagePanelProps) {
  const { iconColor, ...colours } = tones[tone];
  return (
    <MuiCard component="section" aria-label={label} sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, px: 1.75, py: 1.5, ...colours }}>
      <Box component="span" sx={{ display: "flex", mt: "1px", color: iconColor, "& svg": { fontSize: "1.375rem" } }}>
        <Icon name={icon} />
      </Box>
      <Stack useFlexGap sx={{ flex: 1, minWidth: 0, gap: 0.25 }}>
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {children}
      </Stack>
      {onClose && (
        <Box sx={{ mt: -1.5, mr: -1.25 }}>
          <IconButton icon="close" label={closeLabel} tone="inherit" onClick={onClose} />
        </Box>
      )}
    </MuiCard>
  );
}

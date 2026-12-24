import Box from "@mui/material/Box";
import type { ReactNode } from "react";
import { tokens } from "@/theme/tokens";
import { Icon, type IconName } from "./icon";

const { good, goodText, caution, cautionText } = tokens.disruption;

const tones = {
  good: { bgcolor: good, color: goodText, borderColor: good, fontWeight: 600 },
  caution: { bgcolor: caution, color: cautionText, borderColor: caution, fontWeight: 600 },
  plain: { bgcolor: "background.paper", color: "text.primary", borderColor: tokens.color.controlBorder, fontWeight: 500 },
};

const icons: Record<keyof typeof tones, IconName | null> = { good: "check", caution: "tickets", plain: null };

/** A short label that can't be pressed. The words carry the meaning, not the colour. */
export function Pill({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const icon = icons[tone];
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.625,
        boxSizing: "border-box",
        minHeight: 26,
        py: 0.25,
        pl: icon ? 0.75 : 1.125,
        pr: 1.125,
        border: 1,
        borderRadius: "1.5em",
        fontSize: "0.875rem",
        lineHeight: 1.43,
        "& svg": { fontSize: "1rem" },
        ...tones[tone],
      }}
    >
      {icon && <Icon name={icon} />}
      {children}
    </Box>
  );
}

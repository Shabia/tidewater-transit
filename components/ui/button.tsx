import MuiButton from "@mui/material/Button";
import type { ReactNode } from "react";
import { tokens } from "@/theme/tokens";
import { Icon, type IconName } from "./icon";

type ButtonProps = {
  children: ReactNode;
  onClick: () => void;
  /** `primary`, `secondary` and `attention` fill the width. `link` lines up with the text above it. `inline` is underlined. */
  kind?: "primary" | "secondary" | "attention" | "text" | "link" | "inline";
  icon?: IconName;
  /** Smaller text. The button can still be pressed anywhere in a full-size touch target. */
  small?: boolean;
  /** Only as wide as its words, and shorter. For a button inside a card or message. */
  compact?: boolean;
  /** A longer name for screen readers. Has to start with the words on the button. */
  label?: string;
  /** Adds an arrow, for buttons that open another screen. */
  forward?: boolean;
  /** Can't be used now. It looks faded and does nothing, but keeps its place and focus. */
  unavailable?: boolean;
  /** For a button that shows and hides something. */
  expands?: { id: string; open: boolean };
};

const { action, actionEdge, actionPointed, actionText } = tokens.disruption;
const attention = {
  color: actionText,
  bgcolor: action,
  borderColor: actionEdge,
  fontWeight: 600,
  "&:hover": { bgcolor: actionPointed, borderColor: actionEdge },
};

const COMPACT = 34;
const TARGET = 44;
const compactStyle = {
  position: "relative",
  zIndex: 1,
  alignSelf: "flex-start",
  mt: 0.75,
  minHeight: COMPACT,
  px: 1.75,
  py: 0.5,
  fontSize: "0.9375rem",
  fontWeight: 600,
  lineHeight: 1.4,
  // Looks short, but can be pressed anywhere in the taller target.
  "&::after": { content: '""', position: "absolute", inset: `${-(TARGET - COMPACT) / 2 - 1}px -1px` },
};

const inline = { minWidth: 0, minHeight: TARGET, px: 0.5, fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px", "&:hover": { textDecoration: "underline" } };

// Fades the words and edge, but not the focus ring.
const faded = {
  color: "text.disabled",
  borderColor: "divider",
  cursor: "default",
  "&:hover": { backgroundColor: "background.paper", borderColor: "divider" },
};

const fillsWidth = ["primary", "secondary", "attention"];
const variants = { primary: "contained", secondary: "outlined", attention: "outlined", text: "text", link: "text", inline: "text" } as const;

export function Button({
  children,
  onClick,
  kind = "primary",
  icon,
  small = false,
  compact = false,
  label,
  forward = false,
  unavailable = false,
  expands,
}: ButtonProps) {
  return (
    <MuiButton
      variant={variants[kind]}
      size={small ? "small" : "medium"}
      fullWidth={!compact && fillsWidth.includes(kind)}
      onClick={unavailable ? undefined : onClick}
      aria-label={label}
      aria-disabled={unavailable || undefined}
      aria-expanded={expands?.open}
      aria-controls={expands?.id}
      startIcon={icon && <Icon name={icon} />}
      endIcon={forward && <Icon name="forward" />}
      sx={{
        ...(kind === "link" && { alignSelf: "flex-start", ml: -1 }),
        ...(kind === "attention" && attention),
        ...(kind === "inline" && inline),
        ...(compact && compactStyle),
        ...(unavailable && faded),
      }}
    >
      {children}
    </MuiButton>
  );
}

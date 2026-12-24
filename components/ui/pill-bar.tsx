import Box from "@mui/material/Box";
import { useId } from "react";
import { tokens } from "@/theme/tokens";

type PillBarProps<Id extends string> = {
  label: string;
  options: readonly { id: Id; title: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
};

const TARGET = 44;

const bar = {
  display: "grid",
  // One above the other when large text needs the room.
  gridTemplateColumns: "repeat(auto-fit, minmax(min(5.5rem, 100%), 1fr))",
  p: "1px",
  border: 1,
  borderColor: tokens.color.controlBorder,
  borderRadius: `${TARGET / 2}px`,
};

const option = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: TARGET,
  px: 0.5,
  borderRadius: `${TARGET / 2 - 2}px`,
  textAlign: "center",
  cursor: "pointer",
  // The words set the width, so the bar doesn't move when the bold one changes.
  fontWeight: 500,
  "&:hover": { bgcolor: "action.hover" },
  "&:has(:checked)": { bgcolor: "primary.main", color: "primary.contrastText", fontWeight: 600 },
  "&:has(:focus-visible)": { outline: `3px solid ${tokens.color.focus}`, outlineOffset: 2, zIndex: 1 },
};

/** Covers its option and can't be seen, so the browser still handles the keyboard and screen readers. */
const input = { position: "absolute", inset: 0, width: "100%", height: "100%", m: 0, opacity: 0, cursor: "pointer" };

/** Pick one of a few settings. The arrow keys move between them, like any radio buttons. */
export function PillBar<Id extends string>({ label, options, selected, onSelect }: PillBarProps<Id>) {
  const name = useId();
  return (
    <Box role="radiogroup" aria-label={label} sx={bar}>
      {options.map(({ id, title }) => (
        <Box key={id} component="label" sx={option}>
          <Box component="input" type="radio" name={name} value={id} checked={id === selected} onChange={() => onSelect(id)} sx={input} />
          {title}
        </Box>
      ))}
    </Box>
  );
}

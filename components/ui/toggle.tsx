import Box from "@mui/material/Box";
import MuiToggleButton from "@mui/material/ToggleButton";
import { tokens } from "@/theme/tokens";

type ToggleProps<Id extends string> = {
  /** What a screen reader hears before the options. */
  label: string;
  options: readonly { id: Id; title: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
};

const pill = {
  display: "inline-flex",
  p: "2px",
  border: 1,
  borderColor: tokens.color.accentBorder,
  borderRadius: `${tokens.radius.pill}px`,
  bgcolor: "background.paper",
};

/**
 * Two or three small options joined in one pill, with one always on. The kit's own group lets Tab reach only one
 * of them and needs the arrow keys for the rest, which nothing on the page says. Here Tab reaches each one.
 */
export function Toggle<Id extends string>({ label, options, selected, onSelect }: ToggleProps<Id>) {
  return (
    <Box role="group" aria-label={label} sx={pill}>
      {options.map(({ id, title }) => (
        <MuiToggleButton key={id} value={id} selected={id === selected} onClick={() => onSelect(id)}>
          {title}
        </MuiToggleButton>
      ))}
    </Box>
  );
}

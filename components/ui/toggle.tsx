import Box from "@mui/material/Box";
import MuiToggleButton from "@mui/material/ToggleButton";

type ToggleProps<Id extends string> = {
  /** What a screen reader hears before the options. */
  label: string;
  options: readonly { id: Id; title: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
  /** For the direction: side by side unless this says otherwise. */
  className?: string;
};

// The gap between rows leaves room for each button's touch target, which is taller than it looks.
const layout = { display: "inline-flex", gap: "12px 8px" };

/**
 * Two or three small options, with one always on. The kit's own group lets Tab reach only one
 * of them and needs the arrow keys for the rest, which nothing on the page says. Here Tab reaches each one.
 */
export function Toggle<Id extends string>({ label, options, selected, onSelect, className }: ToggleProps<Id>) {
  return (
    <Box role="group" aria-label={label} sx={layout} className={className}>
      {options.map(({ id, title }) => (
        <MuiToggleButton key={id} value={id} selected={id === selected} onClick={() => onSelect(id)}>
          {title}
        </MuiToggleButton>
      ))}
    </Box>
  );
}

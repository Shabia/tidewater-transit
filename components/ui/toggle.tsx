import Box from "@mui/material/Box";
import MuiToggleButton from "@mui/material/ToggleButton";

type ToggleProps<Id extends string> = {
  /** What a screen reader hears before the options. */
  label: string;
  options: readonly { id: Id; title: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
};

const joined = {
  display: "inline-flex",
  "& > :not(:first-of-type)": { marginLeft: "-1px", borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  "& > :not(:last-of-type)": { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
};

/**
 * Two or three options side by side, with one always on. The kit's own group lets Tab reach only one
 * of them and needs the arrow keys for the rest, which nothing on the page says. Here Tab reaches each one.
 */
export function Toggle<Id extends string>({ label, options, selected, onSelect }: ToggleProps<Id>) {
  return (
    <Box role="group" aria-label={label} sx={joined}>
      {options.map(({ id, title }) => (
        <MuiToggleButton key={id} value={id} selected={id === selected} onClick={() => onSelect(id)}>
          {title}
        </MuiToggleButton>
      ))}
    </Box>
  );
}

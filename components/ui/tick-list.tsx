import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { Icon, type IconName } from "./icon";

type TickListProps<Id extends string> = {
  /** What a screen reader hears before the tick boxes. */
  label: string;
  options: readonly { id: Id; title: string; icon?: IconName }[];
  ticked: Readonly<Record<Id, boolean>>;
  onTick: (id: Id, on: boolean) => void;
  /** They keep their ticks, but can't be changed. */
  disabled?: boolean;
  /** Side by side, with a line above. For a few short ones. */
  row?: boolean;
};

const asRow = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(8.5rem, 100%), 1fr))", borderTop: 1, borderColor: "divider" };

/** Tick as many as you like. */
export function TickList<Id extends string>({ label, options, ticked, onTick, disabled = false, row = false }: TickListProps<Id>) {
  return (
    <Box role="group" aria-label={label} sx={row ? asRow : undefined}>
      {options.map(({ id, title, icon }) => (
        <FormControlLabel
          key={id}
          disabled={disabled}
          control={<Checkbox checked={ticked[id]} onChange={(event) => onTick(id, event.target.checked)} />}
          label={
            <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 1.25, "& svg": { flexShrink: 0, color: "primary.main" } }}>
              {icon && <Icon name={icon} />}
              {title}
            </Box>
          }
          sx={{ display: "flex", minHeight: icon ? 48 : 44, m: 0, ml: "-11px" }}
        />
      ))}
    </Box>
  );
}

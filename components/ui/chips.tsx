import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import type { Mode } from "@/data/network";
import { Icon } from "./icon";

/** Goes onto a second line when text is very large, instead of being cut off. */
const grows = { maxWidth: "100%", "& .MuiChip-label": { whiteSpace: "normal" } };

/** The lines used, each with a rail or bus icon. */
export function LineChips({ lines }: { lines: readonly { name: string; mode: Mode }[] }) {
  return (
    <Stack component="span" direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
      {lines.map((line) => (
        <Chip key={line.name} component="span" size="small" icon={<Icon name={line.mode} />} label={line.name} sx={grows} />
      ))}
    </Stack>
  );
}

/** Shortcuts that each open something. */
export function ShortcutChips({ items }: { items: { key: number; label: string; onClick: () => void }[] }) {
  return (
    <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
      {items.map((item) => (
        <Chip
          key={item.key}
          clickable
          component="button"
          type="button"
          variant="outlined"
          color="primary"
          icon={<Icon name="saved" />}
          label={item.label}
          onClick={item.onClick}
        />
      ))}
    </Stack>
  );
}

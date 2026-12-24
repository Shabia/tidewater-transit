import Box from "@mui/material/Box";
import MuiTab from "@mui/material/Tab";
import MuiTabs from "@mui/material/Tabs";
import { useId, type ReactNode } from "react";

type TabsProps<Id extends string> = {
  /** What a screen reader hears before the tabs. */
  label: string;
  tabs: readonly { id: Id; title: string }[];
  selected: Id;
  onSelect: (id: Id) => void;
  /** What the selected tab shows. */
  children: ReactNode;
};

/** Tabs within a screen. The arrow keys move between them and open each one straight away. */
export function Tabs<Id extends string>({ label, tabs, selected, onSelect, children }: TabsProps<Id>) {
  const baseId = useId();
  const panelId = `${baseId}panel`;
  return (
    <div>
      <MuiTabs
        value={selected}
        onChange={(_, id: Id) => onSelect(id)}
        aria-label={label}
        variant="fullWidth"
        selectionFollowsFocus
      >
        {tabs.map((tab) => (
          <MuiTab key={tab.id} id={baseId + tab.id} value={tab.id} label={tab.title} aria-controls={panelId} />
        ))}
      </MuiTabs>
      <Box role="tabpanel" id={panelId} aria-labelledby={baseId + selected} sx={{ pt: 2 }}>
        {children}
      </Box>
    </div>
  );
}

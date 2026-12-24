import Box from "@mui/material/Box";
import MuiTab from "@mui/material/Tab";
import MuiTabs from "@mui/material/Tabs";
import { useId, type ReactNode } from "react";

type TabsProps<Id extends string> = {
  /** What a screen reader hears before the tabs. */
  label: string;
  /** `alerts` adds a red number, such as how many trips are disrupted. */
  tabs: readonly { id: Id; title: string; alerts?: { count: number; label: string } }[];
  selected: Id;
  onSelect: (id: Id) => void;
  /** What the selected tab shows. */
  children: ReactNode;
};

const WithCount = ({ title, count, label }: { title: string; count: number; label: string }) => (
  <Box component="span" sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 1 }}>
    {title}
    <Box
      component="span"
      role="img"
      aria-label={label}
      sx={{ minWidth: "1.25rem", px: 0.625, borderRadius: "0.625rem", bgcolor: "error.main", color: "error.contrastText", fontSize: "0.8125rem", fontWeight: 600, lineHeight: "1.25rem" }}
    >
      {count}
    </Box>
  </Box>
);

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
          <MuiTab key={tab.id} id={baseId + tab.id} value={tab.id} label={tab.alerts ? <WithCount title={tab.title} {...tab.alerts} /> : tab.title} aria-controls={panelId} />
        ))}
      </MuiTabs>
      <Box role="tabpanel" id={panelId} aria-labelledby={baseId + selected} sx={{ pt: 2 }}>
        {children}
      </Box>
    </div>
  );
}

import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import { Icon, type IconName } from "./icon";

type TabBarProps<Id extends string> = {
  label: string;
  tabs: readonly { id: Id; title: string; icon: IconName }[];
  selected: Id;
  /** Also called when the selected tab is tapped again. */
  onSelect: (id: Id) => void;
};

export function TabBar<Id extends string>({ label, tabs, selected, onSelect }: TabBarProps<Id>) {
  return (
    <BottomNavigation component="nav" aria-label={label} showLabels value={selected} onChange={(_, id: Id) => onSelect(id)}>
      {tabs.map((tab) => (
        <BottomNavigationAction
          key={tab.id}
          value={tab.id}
          label={tab.title}
          icon={<Icon name={tab.icon} />}
          aria-current={tab.id === selected ? "page" : undefined}
        />
      ))}
    </BottomNavigation>
  );
}

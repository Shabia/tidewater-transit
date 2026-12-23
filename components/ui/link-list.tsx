import Card from "@mui/material/Card";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Icon, type IconName } from "./icon";

export type LinkListItem = { key: string; icon: IconName; title: string; detail?: string; onClick: () => void };

/** Rows that each open another screen. */
export function LinkList({ items }: { items: LinkListItem[] }) {
  return (
    <Card>
      <List disablePadding>
        {items.map((item, index) => (
          <ListItem key={item.key} disablePadding divider={index < items.length - 1}>
            <ListItemButton onClick={item.onClick}>
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Icon name={item.icon} />
              </ListItemIcon>
              <ListItemText primary={item.title} secondary={item.detail} />
              <Icon name="forward" />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Card>
  );
}

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Icon, type IconName } from "./icon";

export type LinkListItem = { key: string; icon: IconName; title: string; detail?: string; onClick: () => void };

/** Grows with the icon when text is made larger. */
const TILE = "max(40px, 1.5rem + 8px)";

/** Rows that each open another screen. */
export function LinkList({ items }: { items: LinkListItem[] }) {
  return (
    <Card>
      <List disablePadding>
        {items.map((item, index) => (
          <ListItem key={item.key} disablePadding divider={index < items.length - 1}>
            <ListItemButton onClick={item.onClick}>
              <ListItemIcon sx={{ minWidth: 0, mr: 2 }}>
                <Box
                  component="span"
                  sx={{ display: "grid", placeItems: "center", width: TILE, height: TILE, border: 1, borderColor: "divider", borderRadius: 1, color: "primary.main" }}
                >
                  <Icon name={item.icon} />
                </Box>
              </ListItemIcon>
              <ListItemText primary={item.title} secondary={item.detail} />
              <Box component="span" sx={{ display: "flex", color: "primary.main" }}>
                <Icon name="forward" />
              </Box>
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Card>
  );
}

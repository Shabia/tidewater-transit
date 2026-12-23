import MuiCard from "@mui/material/Card";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Icon, type IconName } from "./icon";

export type Row = { key: string; icon?: IconName; title: string; detail: string; problem?: boolean };

/** Rows of information that can't be tapped. */
export function RowList({ rows }: { rows: readonly Row[] }) {
  return (
    <MuiCard>
      <List disablePadding>
        {rows.map((row, index) => (
          <ListItem key={row.key} divider={index < rows.length - 1}>
            {row.icon && (
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Icon name={row.icon} />
              </ListItemIcon>
            )}
            <ListItemText
              primary={row.title}
              secondary={row.detail}
              slotProps={{ secondary: { color: row.problem ? "error" : "textSecondary" } }}
            />
          </ListItem>
        ))}
      </List>
    </MuiCard>
  );
}

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import type { Mode } from "@/data/network";
import { Icon } from "./icon";

/** A train or bus, with its icon. The icon moves above the name when text is very large. */
export const ServiceName = ({ mode, children }: { mode: Mode; children: ReactNode }) => (
  <Box
    component="span"
    sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 0.625, minHeight: 26, "& svg": { color: "primary.main", fontSize: "1.25rem" } }}
  >
    <Icon name={mode} />
    <Typography component="span" sx={{ fontWeight: 500 }}>
      {children}
    </Typography>
  </Box>
);

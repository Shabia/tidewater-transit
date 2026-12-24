import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

type TextProps = {
  children: ReactNode;
  secondary?: boolean;
  /** `large` is for the main fact on a screen, such as journey times. */
  size?: "small" | "normal" | "large";
  strong?: boolean;
  /** Heavier than `strong`. For the one line in a message that matters most. */
  bold?: boolean;
};

const variants = { small: "body2", normal: "body1", large: "h5" } as const;

export function Text({ children, secondary = false, size = "normal", strong = false, bold = false }: TextProps) {
  return (
    <Typography
      variant={variants[size]}
      component="p"
      color={secondary ? "textSecondary" : "textPrimary"}
      sx={bold ? { fontWeight: 600 } : strong ? { fontWeight: 500 } : undefined}
    >
      {children}
    </Typography>
  );
}

/** Part of a line that has just changed, or needs acting on. The words say so too, not only the colour. */
export const Highlight = ({ children }: { children: ReactNode }) => (
  <Box component="span" sx={{ color: "error.main", fontWeight: 600 }}>
    {children}
  </Box>
);

/** A line with an icon in front. The words have to make sense without it. */
export const TextWithIcon = ({ icon, children }: { icon: IconName; children: ReactNode }) => (
  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75, my: 0.25 }}>
    <Box component="span" sx={{ display: "flex", mt: "2px", color: "primary.main", "& svg": { fontSize: "1.25rem" } }}>
      <Icon name={icon} />
    </Box>
    <Text>{children}</Text>
  </Box>
);

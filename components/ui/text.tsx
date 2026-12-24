import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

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

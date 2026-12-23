import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

type TextProps = {
  children: ReactNode;
  secondary?: boolean;
  /** `large` is for the main fact on a screen, such as journey times. */
  size?: "small" | "normal" | "large";
  strong?: boolean;
};

const variants = { small: "body2", normal: "body1", large: "h5" } as const;

export function Text({ children, secondary = false, size = "normal", strong = false }: TextProps) {
  return (
    <Typography
      variant={variants[size]}
      component="p"
      color={secondary ? "textSecondary" : "textPrimary"}
      sx={strong ? { fontWeight: 500 } : undefined}
    >
      {children}
    </Typography>
  );
}

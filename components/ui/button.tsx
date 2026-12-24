import MuiButton from "@mui/material/Button";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

type ButtonProps = {
  children: ReactNode;
  onClick: () => void;
  /** `primary` and `secondary` fill the width. `link` lines up with the text above it. */
  kind?: "primary" | "secondary" | "text" | "link";
  icon?: IconName;
  /** Smaller text. The button can still be pressed anywhere in a full-size touch target. */
  small?: boolean;
  /** Adds an arrow, for buttons that open another screen. */
  forward?: boolean;
};

const variants = { primary: "contained", secondary: "outlined", text: "text", link: "text" } as const;

export function Button({ children, onClick, kind = "primary", icon, small = false, forward = false }: ButtonProps) {
  return (
    <MuiButton
      variant={variants[kind]}
      size={small ? "small" : "medium"}
      fullWidth={kind === "primary" || kind === "secondary"}
      onClick={onClick}
      startIcon={icon && <Icon name={icon} />}
      endIcon={forward && <Icon name="forward" />}
      sx={kind === "link" ? { alignSelf: "flex-start", ml: -1 } : undefined}
    >
      {children}
    </MuiButton>
  );
}

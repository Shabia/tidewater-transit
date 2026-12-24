import MuiButton from "@mui/material/Button";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

type ButtonProps = {
  children: ReactNode;
  onClick: () => void;
  /** `primary` and `secondary` fill the width. `link` lines up with the text above it. */
  kind?: "primary" | "secondary" | "text" | "link";
  icon?: IconName;
  /** Adds an arrow, for buttons that open another screen. */
  forward?: boolean;
};

const variants = { primary: "contained", secondary: "outlined", text: "text", link: "text" } as const;

export function Button({ children, onClick, kind = "primary", icon, forward = false }: ButtonProps) {
  return (
    <MuiButton
      variant={variants[kind]}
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

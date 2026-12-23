import MuiButton from "@mui/material/Button";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

type ButtonProps = {
  children: ReactNode;
  onClick: () => void;
  /** `primary` and `secondary` fill the width. `text` sits beside a heading. */
  kind?: "primary" | "secondary" | "text";
  /** Use when the visible text needs more context. Must start with the visible text. */
  label?: string;
  icon?: IconName;
};

const variants = { primary: "contained", secondary: "outlined", text: "text" } as const;

export function Button({ children, onClick, kind = "primary", label, icon }: ButtonProps) {
  return (
    <MuiButton variant={variants[kind]} fullWidth={kind !== "text"} onClick={onClick} aria-label={label} startIcon={icon && <Icon name={icon} />}>
      {children}
    </MuiButton>
  );
}

import MuiIconButton from "@mui/material/IconButton";
import { Icon, type IconName } from "./icon";

type IconButtonProps = { icon: IconName; label: string; onClick: () => void; tone?: "primary" | "default" | "inherit" };

export function IconButton({ icon, label, onClick, tone = "default" }: IconButtonProps) {
  return (
    <MuiIconButton aria-label={label} color={tone} onClick={onClick}>
      <Icon name={icon} />
    </MuiIconButton>
  );
}

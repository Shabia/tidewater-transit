import AppBar from "@mui/material/AppBar";
import IconButton from "@mui/material/IconButton";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import type { Ref } from "react";
import { Icon } from "./icon";

type ScreenHeaderProps = { title: string; titleRef: Ref<HTMLHeadingElement>; onBack?: () => void };

export function ScreenHeader({ title, titleRef, onBack }: ScreenHeaderProps) {
  return (
    <AppBar position="static" elevation={0} sx={{ flexShrink: 0 }}>
      <Toolbar>
        {onBack && (
          <IconButton edge="start" color="inherit" aria-label="Back" onClick={onBack} sx={{ mr: 1 }}>
            <Icon name="back" />
          </IconButton>
        )}
        {/* Takes focus after each move, so screen readers hear the title. */}
        <Typography variant="h6" component="h1" ref={titleRef} tabIndex={-1}>
          {title}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

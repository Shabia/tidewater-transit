import Box from "@mui/material/Box";
import MuiIconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import type { Ref } from "react";
import { Icon } from "./icon";
import { Ribbon } from "./ribbon";

type ScreenHeaderProps = {
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  onBack?: () => void;
  /** A tall header with a large title and the ribbon behind it. */
  hero?: boolean;
  /** Looks the same, but isn't a real header or heading. For showing one on the UI kit page. */
  example?: boolean;
};

export function ScreenHeader({ title, titleRef, onBack, hero = false, example = false }: ScreenHeaderProps) {
  return (
    <Box
      component={example ? "div" : "header"}
      sx={{
        position: "relative",
        display: "flex",
        alignItems: hero ? "flex-end" : "center",
        gap: 1.5,
        flexShrink: 0,
        minHeight: hero ? 136 : 64,
        px: 2,
        py: 1,
        // Ends in the colour of the screen below, so there is no line between them.
        ...(hero ? { pb: 1, backgroundImage: "linear-gradient(transparent 60%, var(--color-background))" } : { borderBottom: 1, borderColor: "divider" }),
      }}
    >
      {hero && (
        // Starts above the header, so it runs behind the phone's status bar too.
        <Box sx={{ position: "absolute", inset: "-32px 0 0" }}>
          <Ribbon />
        </Box>
      )}
      {onBack && (
        <MuiIconButton color="primary" aria-label="Back" onClick={onBack} sx={{ bgcolor: "action.hover" }}>
          <Icon name="back" />
        </MuiIconButton>
      )}
      {/* Takes focus after each move, so screen readers hear the title. */}
      <Typography variant={hero ? "h4" : "h5"} component={example ? "p" : "h1"} ref={titleRef} tabIndex={example ? undefined : -1} sx={{ position: "relative" }}>
        {title}
      </Typography>
    </Box>
  );
}

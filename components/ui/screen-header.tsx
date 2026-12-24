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
  /** A smaller line above the title, read out as part of it. Gives the header a large title and the ribbon. */
  greeting?: string;
  /** Looks the same, but isn't a real header or heading. For showing one on the UI kit page. */
  example?: boolean;
};

export function ScreenHeader({ title, titleRef, onBack, greeting, example = false }: ScreenHeaderProps) {
  return (
    <Box
      component={example ? "div" : "header"}
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        flexShrink: 0,
        minHeight: 64,
        px: 2,
        py: 1,
        // Ends in the colour of the screen below, so there is no line between them.
        ...(greeting ? { backgroundImage: "linear-gradient(transparent 60%, var(--color-background))" } : { borderBottom: 1, borderColor: "divider" }),
      }}
    >
      {greeting && (
        // Starts above the header, so it runs behind the phone's status bar too. Sized so the waves finish inside the header.
        <Box sx={{ position: "absolute", top: -32, right: 0, width: 300, height: 138 }}>
          <Ribbon />
        </Box>
      )}
      {onBack && (
        <MuiIconButton color="primary" aria-label="Back" onClick={onBack} sx={{ bgcolor: "action.hover" }}>
          <Icon name="back" />
        </MuiIconButton>
      )}
      {/* Takes focus after each move, so screen readers hear the title. */}
      <Typography variant={greeting ? "h4" : "h5"} component={example ? "p" : "h1"} ref={titleRef} tabIndex={example ? undefined : -1} sx={{ position: "relative", minWidth: 0, overflowWrap: "anywhere" }}>
        {greeting && (
          <Typography variant="subtitle1" component="span" sx={{ display: "block" }}>
            {greeting}{" "}
          </Typography>
        )}
        {title}
      </Typography>
    </Box>
  );
}

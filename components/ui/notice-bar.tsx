import Button from "@mui/material/Button";
import SnackbarContent from "@mui/material/SnackbarContent";
import { IconButton } from "./icon-button";

type NoticeBarProps = { text: string; onUndo?: () => void; onClose: () => void };

/**
 * A confirmation above the tabs. It takes up its own space, so it never covers the screen.
 * The shell reads the text out, so this has no live role of its own.
 */
export function NoticeBar({ text, onUndo, onClose }: NoticeBarProps) {
  return (
    <SnackbarContent
      role="group"
      aria-label="Confirmation"
      message={text}
      action={
        <>
          {onUndo && (
            <Button color="inherit" onClick={onUndo}>
              Undo
            </Button>
          )}
          <IconButton icon="close" label="Close" tone="inherit" onClick={onClose} />
        </>
      }
      square
      // On narrow screens the kit lets it grow, which would fill half the phone.
      sx={{ flexGrow: 0, flexShrink: 0 }}
    />
  );
}

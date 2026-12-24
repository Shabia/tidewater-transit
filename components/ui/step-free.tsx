import Box from "@mui/material/Box";
import { stepFreeWords } from "@/lib/words";
import { Icon } from "./icon";

/** A wheelchair, crossed out when it isn't confirmed. Only screen readers get the words. */
export const StepFree = ({ confirmed }: { confirmed: boolean }) => (
  <Box
    component="span"
    role="img"
    aria-label={stepFreeWords(confirmed)}
    sx={{ display: "flex", flexShrink: 0, color: confirmed ? "primary.main" : "text.secondary" }}
  >
    <Icon name={confirmed ? "stepFree" : "notStepFree"} />
  </Box>
);

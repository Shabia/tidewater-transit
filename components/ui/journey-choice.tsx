import MuiCard from "@mui/material/Card";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import { useEffect, useRef } from "react";
import { JourneyTimes, type JourneyTimesProps } from "./journey-times";

type JourneyChoiceProps = {
  label: string;
  /** `name` is everything a screen reader needs to hear to choose. */
  journeys: readonly (JourneyTimesProps & { id: string; name: string })[];
  picked: string | null;
  onPick: (id: string) => void;
};

/** Pick one journey. The arrow keys move between them. */
export function JourneyChoice({ label, journeys, picked, onPick }: JourneyChoiceProps) {
  const pickedRef = useRef<HTMLLabelElement>(null);
  const lastPicked = useRef(picked);

  // Picking one brings up the Switch button, which could take the space this journey was in.
  useEffect(() => {
    if (lastPicked.current === picked) return;
    lastPicked.current = picked;
    pickedRef.current?.scrollIntoView({ block: "nearest" });
  }, [picked]);

  return (
    <MuiCard sx={{ overflow: "visible" }}>
      <RadioGroup aria-label={label} value={picked} onChange={(event) => onPick(event.target.value)} sx={{ flexWrap: "nowrap" }}>
        {journeys.map(({ id, name, ...times }, index) => (
          <FormControlLabel
            key={id}
            ref={id === picked ? pickedRef : undefined}
            value={id}
            control={<Radio slotProps={{ input: { "aria-label": name } }} sx={{ mt: "-9px", mb: "-9px", ml: "-10px" }} />}
            disableTypography
            label={<JourneyTimes {...times} />}
            sx={{
              alignItems: "flex-start",
              m: 0,
              pl: 1.75,
              pr: 1.5,
              py: 1,
              scrollMarginBlock: 8,
              ...(index < journeys.length - 1 && { borderBottom: 1, borderColor: "divider" }),
              ...(id === picked && { bgcolor: "action.hover" }),
            }}
          />
        ))}
      </RadioGroup>
    </MuiCard>
  );
}

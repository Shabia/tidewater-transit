import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import MuiCard from "@mui/material/Card";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useId } from "react";

type Choice<Value extends string> = { value: Value; title: string; detail: string; end?: string };

type ChoiceListProps<Value extends string> = {
  label: string;
  choices: readonly Choice<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

/** Pick one from a short list. */
export function ChoiceList<Value extends string>({ label, choices, value, onChange }: ChoiceListProps<Value>) {
  const labelId = useId();
  return (
    <FormControl fullWidth>
      <FormLabel id={labelId} sx={{ pt: 1, mb: 1.5, color: "text.primary", typography: "h6", "&.Mui-focused": { color: "text.primary" } }}>
        {label}
      </FormLabel>
      <MuiCard>
        <RadioGroup aria-labelledby={labelId} value={value} onChange={(event) => onChange(event.target.value as Value)}>
          {choices.map((choice, index) => (
            <FormControlLabel
              key={choice.value}
              value={choice.value}
              control={<Radio />}
              disableTypography
              label={
                <Stack component="span" direction="row" useFlexGap spacing={1} sx={{ flex: 1, justifyContent: "space-between" }}>
                  <Box component="span" sx={{ minWidth: 0 }}>
                    <Typography component="span" sx={{ display: "block", fontWeight: 500 }}>
                      {choice.title}
                    </Typography>
                    <Typography component="span" variant="body2" color="textSecondary" sx={{ display: "block" }}>
                      {choice.detail}
                    </Typography>
                  </Box>
                  {choice.end && (
                    <Typography component="span" sx={{ fontWeight: 500 }}>
                      {choice.end}
                    </Typography>
                  )}
                </Stack>
              }
              sx={{ m: 0, py: 1, pl: 0.5, pr: 2, ...(index < choices.length - 1 && { borderBottom: 1, borderColor: "divider" }) }}
            />
          ))}
        </RadioGroup>
      </MuiCard>
    </FormControl>
  );
}

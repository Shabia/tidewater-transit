import Box from "@mui/material/Box";
import MuiCard from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import type { Mode } from "@/data/network";
import { Icon } from "./icon";
import { Pill } from "./pill";
import { StepFree } from "./step-free";

export type JourneyTimesProps = {
  mode: Mode;
  service: string;
  label?: ReactNode;
  stepFree: boolean;
  leaves: string;
  length: string;
  arrives: string;
  late: string;
  ticket: { valid: boolean; words: string };
};

const Fact = ({ name, value, width }: { name: string; value: string; width?: string }) => (
  <Box component="span" sx={{ display: "flex", flexDirection: "column", ...(width && { flex: `1 1 ${width}` }) }}>
    <Typography variant="body2" component="span" color="textSecondary">
      {name}
    </Typography>
    <Typography component="span" sx={{ fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.33, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
      {value}
    </Typography>
  </Box>
);

const column = { display: "flex", flexDirection: "column", gap: 0.5 };

/** One journey: what it is, when it leaves and arrives, how late, and its ticket. The columns stack when text is large. */
export function JourneyTimes({ mode, service, label, stepFree, leaves, length, arrives, late, ticket }: JourneyTimesProps) {
  return (
    <Box component="span" sx={{ flex: 1, minWidth: 0, ...column, gap: 0.25 }}>
      <Box component="span" sx={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 1 }}>
        <Box component="span" sx={{ flex: 1, minWidth: "min-content", display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 1, rowGap: 0.25 }}>
          <Box component="span" sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 0.625, minHeight: 26, "& svg": { color: "primary.main", fontSize: "1.25rem" } }}>
            <Icon name={mode} />
            <Typography component="span" sx={{ fontWeight: 500 }}>
              {service}
            </Typography>
          </Box>
          {label}
        </Box>
        <StepFree confirmed={stepFree} />
      </Box>
      <Box component="span" sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", columnGap: 1, rowGap: 0.5 }}>
        <Box component="span" sx={{ flex: "1 1 9rem", minWidth: 0, ...column }}>
          <Box component="span" sx={{ display: "flex", flexWrap: "wrap", columnGap: 1, rowGap: 0.5 }}>
            <Fact name="Leaves" value={leaves} width="3.2rem" />
            <Fact name="Journey time" value={length} width="5.2rem" />
          </Box>
          <Box component="span" sx={{ display: "flex" }}>
            <Pill tone={ticket.valid ? "good" : "caution"}>{ticket.words}</Pill>
          </Box>
        </Box>
        <Box component="span" sx={{ minWidth: "5.2rem", ...column }}>
          <Fact name="Arrives" value={arrives} />
          <Typography component="span" sx={{ fontWeight: 500, lineHeight: 1.625 }}>
            {late}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

/** A journey on its own, that can't be picked. */
export const JourneyTimesCard = (props: JourneyTimesProps) => (
  <MuiCard sx={{ display: "flex", px: 1.75, py: 1 }}>
    <JourneyTimes {...props} />
  </MuiCard>
);

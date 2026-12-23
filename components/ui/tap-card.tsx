import MuiCard from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import type { Mode } from "@/data/network";
import { LineChips } from "./chips";

/** A card that opens another screen. Everything inside is a `span`, because the card is a button. */
function TapCard({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <MuiCard>
      <CardActionArea onClick={onClick}>
        <CardContent component="span" sx={{ display: "block" }}>
          {children}
        </CardContent>
      </CardActionArea>
    </MuiCard>
  );
}

const Title = ({ children }: { children: ReactNode }) => (
  <Typography variant="subtitle1" component="span" sx={{ display: "block", fontWeight: 500 }}>
    {children}
  </Typography>
);

const Detail = ({ children, spaced = false }: { children: ReactNode; spaced?: boolean }) => (
  <Typography variant="body2" component="span" color="textSecondary" sx={{ display: "block", mt: spaced ? 1.5 : 0 }}>
    {children}
  </Typography>
);

const Times = ({ children }: { children: ReactNode }) => (
  <Typography variant="h6" component="span" sx={{ display: "block", fontVariantNumeric: "tabular-nums" }}>
    {children}
  </Typography>
);

type TripCardProps = { name: string; from: string; to: string; departures: string[]; onClick: () => void };

export function TripCard({ name, from, to, departures, onClick }: TripCardProps) {
  return (
    <TapCard onClick={onClick}>
      <Title>{name}</Title>
      <Detail>
        {from} to {to}
      </Detail>
      <Detail spaced>Next departures</Detail>
      <Times>{departures.join(", ")}</Times>
    </TapCard>
  );
}

type JourneyCardProps = {
  leaves: string;
  arrives: string;
  length: string;
  lines: { name: string; mode: Mode }[];
  changes: string;
  onClick: () => void;
};

export function JourneyCard({ leaves, arrives, length, lines, changes, onClick }: JourneyCardProps) {
  return (
    <TapCard onClick={onClick}>
      <Stack component="span" spacing={1}>
        <Stack component="span" direction="row" useFlexGap sx={{ alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap" }}>
          <Times>
            {leaves} to {arrives}
          </Times>
          <Detail>{length}</Detail>
        </Stack>
        <LineChips lines={lines} />
        <Detail>{changes}</Detail>
      </Stack>
    </TapCard>
  );
}

export function TicketCard({ type, route, status, onClick }: { type: string; route: string; status: string; onClick: () => void }) {
  return (
    <TapCard onClick={onClick}>
      <Title>{type}</Title>
      <Detail>{route}</Detail>
      <Detail>{status}</Detail>
    </TapCard>
  );
}

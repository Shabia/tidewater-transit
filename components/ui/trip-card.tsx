import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

type TripCardProps = {
  name: string;
  from: string;
  to: string;
  departures: string[];
  onClick: () => void;
};

export function TripCard({ name, from, to, departures, onClick }: TripCardProps) {
  return (
    <Card>
      <CardActionArea onClick={onClick}>
        <CardContent>
          <Typography variant="subtitle1" component="span" sx={{ display: "block", fontWeight: 500 }}>
            {name}
          </Typography>
          <Typography variant="body2" component="span" color="textSecondary" sx={{ display: "block" }}>
            {from} to {to}
          </Typography>
          <Typography variant="body2" component="span" color="textSecondary" sx={{ display: "block", mt: 1.5 }}>
            Next departures
          </Typography>
          <Typography variant="h6" component="span" sx={{ display: "block", fontVariantNumeric: "tabular-nums" }}>
            {departures.join(", ")}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

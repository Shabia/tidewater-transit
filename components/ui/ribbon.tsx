import Box from "@mui/material/Box";
import { tokens } from "@/theme/tokens";

/**
 * The one piece of decoration: waves and a buoy, drawn from the shapes in the theme.
 * Fills whatever it's put in, in proportion from the top right. Only for Home and tickets.
 */
export function Ribbon() {
  return (
    <Box
      component="svg"
      viewBox="0 0 390 180"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden
      sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      {tokens.ribbon.map(({ d, fill, line }) => (
        <path key={d} d={d} {...(line ? { fill: "none", stroke: fill, strokeWidth: line, strokeLinecap: "round" } : { fill })} />
      ))}
    </Box>
  );
}

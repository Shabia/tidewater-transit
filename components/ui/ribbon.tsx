import Box from "@mui/material/Box";
import { useId } from "react";
import { tokens } from "@/theme/tokens";

const [sky, lilac, pink, rose, orange, sand] = tokens.color.ribbon;

/** How far apart the lines along the ribbon are. */
const TRACKS = Array.from({ length: 9 }, (_, index) => index * 11);

/**
 * The one piece of decoration: a tide of colour with tracks running along it.
 * Stretches to fill whatever it's put in. Only for Home and tickets.
 */
export function Ribbon() {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;
  return (
    <Box
      component="svg"
      viewBox="0 0 390 180"
      preserveAspectRatio="none"
      aria-hidden
      sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id={`${id}wide`} x1="60" y1="0" x2="390" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={sky} />
          <stop offset="0.3" stopColor={lilac} />
          <stop offset="0.52" stopColor={pink} />
          <stop offset="0.74" stopColor={rose} />
          <stop offset="1" stopColor={orange} />
        </linearGradient>
        <linearGradient id={`${id}fold`} x1="250" y1="0" x2="390" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={orange} />
          <stop offset="0.45" stopColor={sand} />
          <stop offset="0.75" stopColor={rose} />
          <stop offset="1" stopColor={lilac} />
        </linearGradient>
        <linearGradient id={`${id}shade`} x1="318" y1="66" x2="306" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={tokens.color.primary} stopOpacity="0.45" />
          <stop offset="1" stopColor={tokens.color.primary} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}fade`} x1="60" y1="0" x2="170" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id={`${id}edge`} maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="180">
          <rect width="390" height="180" fill={url("fade")} />
        </mask>
        <clipPath id={`${id}shape`}>
          <path d="M60 0C150 62 262 66 390 158V0Z" />
        </clipPath>
      </defs>
      <g mask={url("edge")}>
        <path d="M60 0C150 62 262 66 390 158V0Z" fill={url("wide")} />
        <g clipPath={url("shape")} fill="none" stroke="#fff" strokeWidth="1" strokeOpacity="0.4">
          {TRACKS.map((gap) => (
            <path key={gap} d={`M${60 + gap * 1.6} ${-gap * 0.2}C${150 + gap} ${62 - gap * 0.7} ${262 + gap * 0.6} ${66 - gap * 0.6} 390 ${158 - gap * 1.2}`} />
          ))}
        </g>
        {/* The shadow where the ribbon folds over itself. */}
        <path d="M222 0C276 40 340 58 390 128V60L262 0Z" fill={url("shade")} />
        <path d="M242 0C284 36 346 48 390 104V0Z" fill={url("fold")} />
      </g>
    </Box>
  );
}

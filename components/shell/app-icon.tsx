import { tokens } from "@/theme/tokens";

const { sky, farWave, nearWave, buoy } = tokens.phone.icon;

/** The app's icon, as it looks on a phone. */
export const AppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 62 62" aria-hidden className={className} style={{ background: sky }}>
    <path d="M0 34c10-9 21-9 31 0s21 9 31 0v28H0z" fill={farWave} />
    <path d="M0 46c10-7 21-7 31 0s21 7 31 0v16H0z" fill={nearWave} />
    <circle cx="44" cy="18" r="6" fill={buoy} />
  </svg>
);

/** Times are minutes after midnight. */

/** The app's clock is fixed at 07:40 on a weekday so the demo is always the same. */
export const NOW = 7 * 60 + 40;

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60) % 24;
  return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Turns "07:40" into minutes after midnight. */
export function parseTime(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

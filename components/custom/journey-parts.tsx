import { LineChips } from "@/components/ui/chips";
import { Text } from "@/components/ui/text";
import { lineMode } from "@/data/network";
import type { Leg } from "@/lib/find-journeys";
import { formatTime } from "@/lib/time";
import styles from "./journey-parts.module.css";

/** Each part of a journey in order, with where to change. */
export function JourneyParts({ legs }: { legs: readonly Leg[] }) {
  return (
    <ol className={styles.parts}>
      {legs.map((leg, index) => (
        <li key={leg.departs}>
          {index > 0 && (
            <div className={styles.change}>
              <Text secondary>
                Change at {leg.from}. {leg.departs - legs[index - 1].arrives} min to connect.
              </Text>
            </div>
          )}
          <div className={styles.leg}>
            <Text strong>
              {formatTime(leg.departs)} {leg.from}
            </Text>
            <div>
              <LineChips lines={[{ name: leg.line, mode: lineMode(leg.line) }]} />
              <Text secondary size="small">
                {leg.stopCount} {leg.stopCount === 1 ? "stop" : "stops"}, {leg.arrives - leg.departs} min
              </Text>
            </div>
            <Text strong>
              {formatTime(leg.arrives)} {leg.to}
            </Text>
          </div>
        </li>
      ))}
    </ol>
  );
}

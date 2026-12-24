import { LineChips } from "@/components/ui/chips";
import { SpreadOut } from "@/components/ui/layout";
import { Text } from "@/components/ui/text";
import { lineMode, type Mode } from "@/data/network";
import { StepFree } from "@/components/ui/step-free";
import type { Leg } from "@/lib/find-journeys";
import { formatTime } from "@/lib/time";
import styles from "./journey-parts.module.css";

/** A replacement bus isn't one of the network's lines, so it says what it is and leaves out the stops. */
type Part = Omit<Leg, "stopCount"> & { stopCount?: number; mode?: Mode; stepFree?: boolean };

/** Each part of a journey in order, with where to change. */
export function JourneyParts({ legs }: { legs: readonly Part[] }) {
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
              {leg.stepFree === undefined ? (
                <LineChips lines={[{ name: leg.line, mode: leg.mode ?? lineMode(leg.line) }]} />
              ) : (
                <SpreadOut>
                  <LineChips lines={[{ name: leg.line, mode: leg.mode ?? lineMode(leg.line) }]} />
                  <StepFree confirmed={leg.stepFree} />
                </SpreadOut>
              )}
              {leg.stopCount !== undefined && (
                <Text secondary size="small">
                  {leg.stopCount} {leg.stopCount === 1 ? "stop" : "stops"}, {leg.arrives - leg.departs} min
                </Text>
              )}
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

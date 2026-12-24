import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Beside, Group } from "@/components/ui/layout";
import { ScreenBody } from "@/components/ui/section";
import { JourneyCard } from "@/components/ui/tap-card";
import { Text } from "@/components/ui/text";
import { lineMode } from "@/data/network";
import { findSavedTrip } from "@/lib/app-state";
import { findJourneys, type Journey } from "@/lib/find-journeys";
import { formatTime } from "@/lib/time";
import type { ScreenProps } from "./types";

const describeChanges = ({ legs }: Journey) => (legs.length === 1 ? "Direct" : `1 change at ${legs[0].to}`);

type ResultsProps = ScreenProps<"results"> & {
  /** The journeys to list, if some are hidden or in a different order. `note` says so. */
  journeys?: readonly Journey[];
  note?: ReactNode;
};

export function Results({ screen, state, dispatch, journeys, note }: ResultsProps) {
  const { from, to, day, time } = screen;
  const listed = journeys ?? findJourneys(from, to, time);
  const saved = Boolean(findSavedTrip(state, { from, to }));

  return (
    <ScreenBody>
      <Beside
        end={
          <IconButton
            icon={saved ? "saved" : "save"}
            tone="primary"
            label={saved ? "Remove saved trip" : "Save this trip"}
            onClick={() => dispatch({ type: saved ? "removeTrip" : "saveTrip", from, to })}
          />
        }
      >
        <Text strong>
          {from} to {to}
        </Text>
        <Text secondary size="small">
          {day}, leaving after {formatTime(time)}
        </Text>
      </Beside>
      {listed.length === 0 && !note && <Text secondary>No more journeys that day. Try an earlier time or tomorrow.</Text>}
      <Group>
        {listed.map((journey) => (
          <JourneyCard
            key={`${journey.departs}/${journey.arrives}`}
            leaves={formatTime(journey.departs)}
            arrives={formatTime(journey.arrives)}
            length={`${journey.arrives - journey.departs} min`}
            lines={journey.legs.map(({ line }) => ({ name: line, mode: lineMode(line) }))}
            changes={describeChanges(journey)}
            onClick={() => dispatch({ type: "open", screen: { name: "details", journey, day } })}
          />
        ))}
      </Group>
      {note}
    </ScreenBody>
  );
}

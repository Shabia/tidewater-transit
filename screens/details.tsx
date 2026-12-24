import { JourneyParts } from "@/components/custom/journey-parts";
import { Button } from "@/components/ui/button";
import { Card, Group } from "@/components/ui/layout";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { findSavedTrip } from "@/lib/app-state";
import { formatTime } from "@/lib/time";
import type { ScreenProps } from "./types";

export function Details({ screen, state, dispatch }: ScreenProps<"details">) {
  const { journey, day } = screen;
  const { from, to, departs, arrives, legs } = journey;
  const saved = Boolean(findSavedTrip(state, { from, to }));

  return (
    <ScreenBody>
      <Group gap={0}>
        <Text size="large">
          {formatTime(departs)} to {formatTime(arrives)}
        </Text>
        <Text secondary>
          {from} to {to}
        </Text>
        <Text secondary>
          {day}, {arrives - departs} min
        </Text>
      </Group>
      <Card>
        <JourneyParts legs={legs} />
      </Card>
      <Group>
        <Button forward onClick={() => dispatch({ type: "open", screen: { name: "buy", from, to, type: "Single", journey } })}>
          Buy a ticket
        </Button>
        <Button
          kind="secondary"
          icon={saved ? "saved" : "save"}
          onClick={() => dispatch({ type: saved ? "removeTrip" : "saveTrip", from, to })}
        >
          {saved ? "Remove saved trip" : "Save this trip"}
        </Button>
      </Group>
    </ScreenBody>
  );
}

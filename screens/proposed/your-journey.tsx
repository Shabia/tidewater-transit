import { JourneyParts } from "@/components/custom/journey-parts";
import { Button } from "@/components/ui/button";
import { Card, Group } from "@/components/ui/layout";
import { MessagePanel } from "@/components/ui/message-panel";
import { Pill } from "@/components/ui/pill";
import { ScreenBody, Section } from "@/components/ui/section";
import { ServiceName } from "@/components/ui/service-name";
import { Text } from "@/components/ui/text";
import { findTrip } from "@/lib/my-trips";
import * as words from "@/lib/words";
import type { ProposedProps } from "../types";

/** Journey details for what they've switched to today, with a way back to their own train. */
export function YourJourney({ screen, state, dispatch }: ProposedProps<"yourJourney">) {
  const trip = findTrip(state, screen.tripId);
  if (!trip?.switched) return null;
  const { from, to, switched, sooner } = trip;
  const { leaves, length, arrives } = words.times(switched);
  return (
    <ScreenBody>
      <MessagePanel tone="good" icon="check" title={words.switchedTo(switched)} />
      <Group>
        <Group gap={0}>
          <Text size="large">
            {leaves} to {arrives}
          </Text>
          <Text secondary>
            {from} to {to}
          </Text>
          <Text>{length} journey</Text>
          <Text>{words.arrive(switched)}</Text>
        </Group>
        <div>
          <Pill tone="good">{words.ticketWords(switched)}</Pill>
        </div>
      </Group>
      <Card>
        <JourneyParts
          legs={[{ from, to, line: switched.service, mode: switched.mode, departs: switched.departs, arrives: switched.arrives, stepFree: switched.stepFree }]}
        />
      </Card>
      <Section title="Your original trip">
        <Card>
          <Group>
            <Group gap={0}>
              <ServiceName mode={trip.train.mode}>{words.originalTrain(trip)}</ServiceName>
              {sooner === null ? (
                <Text>{words.originalArrival(trip)}</Text>
              ) : (
                <>
                  <div>
                    <Pill tone="good">{words.RUNNING_AGAIN}</Pill>
                  </div>
                  <Text>{words.arriveSooner(trip)}</Text>
                </>
              )}
            </Group>
            <Button kind="secondary" label={words.switchBackTo(trip)} onClick={() => dispatch({ type: "switchBack", tripId: trip.id })}>
              Switch back
            </Button>
            {switched.bought && (
              <Text secondary size="small">
                {words.stillHaveTicket(switched)}
              </Text>
            )}
          </Group>
        </Card>
      </Section>
    </ScreenBody>
  );
}

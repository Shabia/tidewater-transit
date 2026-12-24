import { Button } from "@/components/ui/button";
import { JourneyChoice } from "@/components/ui/journey-choice";
import { JourneyTimesCard } from "@/components/ui/journey-times";
import { Card, SpreadOut } from "@/components/ui/layout";
import { MessagePanel } from "@/components/ui/message-panel";
import { Pill } from "@/components/ui/pill";
import { ActionBar, ScreenBody, Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { stayOnTrain, type OfferedJourney } from "@/lib/disruptions";
import { findTrip, pickedJourney, waysFor } from "@/lib/my-trips";
import * as words from "@/lib/words";
import type { ProposedProps } from "../types";

const IF_YOU_SWITCH = "If you switch";

const describeTicket = (journey: Pick<OfferedJourney, "ticket">) => ({ valid: journey.ticket.valid, words: words.ticketWords(journey) });

const toChoice = (journey: OfferedJourney) => {
  const { id, mode, service, label, stepFree } = journey;
  return {
    id,
    mode,
    service,
    stepFree,
    label: label && <Pill tone="plain">{label}</Pill>,
    name: words.journeyForScreenReaders(journey),
    ticket: describeTicket(journey),
    ...words.times(journey),
  };
};

function OtherJourneys({ screen, state, dispatch }: ProposedProps<"disruption">) {
  const { shown, total, filtered } = waysFor(state, screen.tripId);
  const showAll = () => dispatch({ type: "showAllJourneys" });

  if (total === 0) {
    return (
      <Card>
        <Text bold>{words.NO_OTHER_WAY}</Text>
        <Text>This page will update if that changes.</Text>
      </Card>
    );
  }
  if (shown.length === 0) {
    return (
      <Card>
        <Text bold>No step free routes available</Text>
        <Text>{words.notStepFree(total)}</Text>
        <Button kind="inline" onClick={showAll}>
          Show all journeys
        </Button>
      </Card>
    );
  }
  return (
    <>
      <JourneyChoice
        label={IF_YOU_SWITCH}
        journeys={shown.map(toChoice)}
        picked={pickedJourney(state)?.id ?? null}
        onPick={(journeyId) => dispatch({ type: "pickJourney", journeyId })}
      />
      {filtered && shown.length < total && (
        <SpreadOut>
          <Text>Only showing step free journeys</Text>
          <Button kind="inline" onClick={showAll}>
            Show all {total}
          </Button>
        </SpreadOut>
      )}
    </>
  );
}

/** What's wrong with one trip, when they'd arrive if they stay, and what they could switch to. */
export function Disruption({ screen, state, dispatch }: ProposedProps<"disruption">) {
  const trip = findTrip(state, screen.tripId);
  if (!trip) return null;
  const stay = stayOnTrain(trip);
  return (
    <ScreenBody>
      <MessagePanel tone="alert" icon="alert" label="Disruption" title={words.trainLate(trip)}>
        <Text>{words.reason(trip)}</Text>
        <Text secondary size="small">
          {words.issued(trip)}
        </Text>
      </MessagePanel>
      <Section title="Arrive if you stay">
        <JourneyTimesCard
          mode={trip.train.mode}
          service={words.yourTrain(trip)}
          stepFree={stay.stepFree}
          ticket={describeTicket(stay)}
          {...words.times(stay)}
        />
      </Section>
      <Section title={IF_YOU_SWITCH}>
        <OtherJourneys screen={screen} state={state} dispatch={dispatch} />
      </Section>
    </ScreenBody>
  );
}

/** Only there once a journey is picked. */
export function SwitchBar({ state, dispatch }: ProposedProps<"disruption">) {
  const journey = pickedJourney(state);
  if (!journey) return null;
  return (
    <ActionBar>
      <Button kind="attention" onClick={() => dispatch({ type: "switchJourney" })}>
        {words.switchButton(journey)}
      </Button>
    </ActionBar>
  );
}

import { Button } from "@/components/ui/button";
import { MessagePanel } from "@/components/ui/message-panel";
import { TopOfScreen } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { inAppAlert } from "@/lib/alerts";
import type { TripNow } from "@/lib/my-trips";
import * as words from "@/lib/words";
import type { ProposedProps } from "../types";

type Dispatch = Pick<ProposedProps<"home">, "dispatch">;
export type TripProps = Dispatch & { trip: TripNow };

/** A button to the disruption page, or a line saying there's no other way. */
export function OtherWays({ trip, dispatch }: TripProps) {
  if (!trip.hasOtherWays) return <Text bold>{words.NO_OTHER_WAY}</Text>;
  return (
    <Button kind="attention" compact label={`See other ways for ${trip.name}`} onClick={() => dispatch({ type: "openTrip", tripId: trip.id })}>
      See other ways
    </Button>
  );
}

/** One late trip, on Home or at the top of another page. */
export const LateAlert = ({ trip, dispatch, onClose }: TripProps & { onClose?: () => void }) => (
  <MessagePanel
    tone="alert"
    icon="alert"
    label="Disruption"
    title={words.lateTitle(trip)}
    onClose={onClose}
    closeLabel={`Close alert for ${trip.name}`}
  >
    <Text>{words.reason(trip)}</Text>
    <OtherWays trip={trip} dispatch={dispatch} />
  </MessagePanel>
);

/** The alert under the title of most pages. It stays until it's closed. */
export function InAppAlert({ state, dispatch }: Dispatch & Pick<ProposedProps<"home">, "state">) {
  const trip = inAppAlert(state);
  if (!trip) return null;
  return (
    <TopOfScreen>
      <LateAlert trip={trip} dispatch={dispatch} onClose={() => dispatch({ type: "closeAlert", tripId: trip.id })} />
    </TopOfScreen>
  );
}

import { findOffer } from "@/lib/my-trips";
import { singleFor } from "@/lib/tickets";
import * as words from "@/lib/words";
import { CheckTicket } from "../pay";
import type { ProposedProps } from "../types";

/** A ticket for a journey they want to switch to. They haven't switched until they pay. */
export function CheckAndPay({ screen, state, dispatch }: ProposedProps<"checkAndPay">) {
  const offer = findOffer(state, screen.tripId, screen.journeyId);
  if (!offer || offer.journey.ticket.valid) return null;
  const { trip, journey } = offer;
  const { price } = offer.journey.ticket;
  return (
    <CheckTicket
      from={trip.from}
      to={trip.to}
      option={singleFor(journey.service, price)}
      button={words.payButton(price)}
      onPay={() => dispatch({ type: "payAndSwitch" })}
    />
  );
}

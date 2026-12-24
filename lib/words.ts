import type { Mode } from "@/data/network";
import type { DisruptedTrip, OfferedJourney } from "./disruptions";
import { formatPrice } from "./tickets";
import { formatTime } from "./time";

/** The words about disruptions that have something from the data in them. They come from the brief, so change them there first. */

const vehicle = (mode: Mode) => (mode === "bus" ? "bus" : "train");
const late = (minutes: number) => `${minutes} min late`;

export const NO_OTHER_WAY = "No alternative routes available";

type Trip = Pick<DisruptedTrip, "name" | "train" | "update">;

export const lateTitle = ({ name, update }: Trip) => `${name}: ${late(update.notInRecord.minutesLate)}`;
export const reason = ({ update: { record } }: Trip) => `${record.reason}, ends around ${formatTime(record.endsAround)}`;
export const tripsDisrupted = (count: number) => `${count} of your trips are disrupted`;

const trainTime = ({ train }: Pick<Trip, "train">) => formatTime(train.departs);
export const cardLate = (trip: Trip) => `${trainTime(trip)}, ${late(trip.update.notInRecord.minutesLate)}`;
export const trainLate = (trip: Trip) => `${trainTime(trip)} is ${late(trip.update.notInRecord.minutesLate)}`;
export const yourTrain = (trip: Pick<Trip, "train">) => `Your ${trainTime(trip)} ${vehicle(trip.train.mode)}`;
export const issued = ({ update: { notInRecord } }: Trip) => `${notInRecord.issuedBy}, updated ${formatTime(notInRecord.updatedAt)}`;

type Times = { departs: number; arrives: number; minutesLate: number };
export const times = ({ departs, arrives, minutesLate }: Times) => ({
  leaves: formatTime(departs),
  length: `${arrives - departs} min`,
  arrives: formatTime(arrives),
  late: late(minutesLate),
});

type Ways = Pick<OfferedJourney, "ticket" | "departs" | "mode">;
export const ticketWords = ({ ticket }: Pick<Ways, "ticket">) => (ticket.valid ? "Ticket valid" : `New ticket ${formatPrice(ticket.price)}`);
export const switchButton = ({ ticket, departs, mode }: Ways) =>
  ticket.valid ? `Switch to the ${formatTime(departs)} ${vehicle(mode)}` : `Buy ${formatPrice(ticket.price)} ticket and switch`;

export const notStepFree = (count: number) =>
  count === 1 ? "There is 1 other journey, but it may not be step free." : `There are ${count} other journeys, but they may not be step free.`;

export const stepFreeWords = (stepFree: boolean) => (stepFree ? "Step free" : "Step free not confirmed");

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Everything about a journey in one go, for the radio button's name. */
export function journeyForScreenReaders(journey: OfferedJourney) {
  const { leaves, length, arrives, late } = times(journey);
  return [
    journey.service,
    journey.label && lowerFirst(journey.label),
    `leaves ${leaves}`,
    `journey time ${length}`,
    `arrives ${arrives}`,
    late,
    lowerFirst(ticketWords(journey)),
    lowerFirst(stepFreeWords(journey.stepFree)),
  ]
    .filter(Boolean)
    .join(", ");
}

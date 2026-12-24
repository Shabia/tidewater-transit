import type { Mode } from "@/data/network";
import { stayOnTrain, type DisruptedTrip, type OfferedJourney } from "./disruptions";
import type { SwitchedJourney, TripNow } from "./my-trips";
import { formatPrice } from "./tickets";
import { formatTime } from "./time";

/** The words about disruptions that have something from the data in them. They come from the brief, so change them there first. */

const vehicle = (mode: Mode) => (mode === "bus" ? "bus" : "train");
export const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const late = (minutes: number) => `${minutes} min late`;

export const NO_OTHER_WAY = "No alternative routes available";

type Trip = Pick<DisruptedTrip, "name" | "train" | "update">;

export const lateTitle = ({ name, update }: Trip) => `${name}: ${late(update.notInRecord.minutesLate)}`;
export const reason = ({ update: { record } }: Trip) => `${record.reason}, ends around ${formatTime(record.endsAround)}`;
/** For when the end time has its own line. */
export const cause = ({ update: { record } }: Trip) => record.reason;
export const nowEnds = ({ update: { record } }: Trip) => `Now ends around ${formatTime(record.endsAround)}`;
export const endWas = ({ firstEnd, update }: Trip & Pick<DisruptedTrip, "firstEnd">) =>
  firstEnd === null ? null : `It was ${formatTime(firstEnd)}. Updated ${formatTime(update.notInRecord.updatedAt)}`;
/** For the lock screen, where there's less room. */
export const nowEndsNot = (trip: Trip, firstEnd: number) => `${nowEnds(trip)}, not ${formatTime(firstEnd)}`;
export const tripsDisrupted = (count: number) => `${count} of your trips are disrupted`;

const trainTime = ({ train }: Pick<Trip, "train">) => formatTime(train.departs);
export const cardLate = (trip: Trip) => `${trainTime(trip)}, ${late(trip.update.notInRecord.minutesLate)}`;
export const trainLate = (trip: Trip) => `${trainTime(trip)} is ${late(trip.update.notInRecord.minutesLate)}`;
export const yourTrain = ({ train }: Pick<Trip, "train">) => `Your ${vehicleAt(train)}`;
export const issuer = ({ update }: Trip) => update.notInRecord.issuedBy;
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
  ticket.valid ? `Switch to the ${vehicleAt({ departs, mode })}` : `Buy ${formatPrice(ticket.price)} ticket and switch`;

export const payButton = (price: number) => `Pay ${formatPrice(price)} and switch`;

/** "07:50 bus" */
const vehicleAt = ({ departs, mode }: Pick<OfferedJourney, "departs" | "mode">) => `${formatTime(departs)} ${vehicle(mode)}`;
/** "07:50 replacement bus", or "07:45 Bus 7" */
export const serviceAt = ({ departs, service, replacement }: SwitchedJourney) =>
  `${formatTime(departs)} ${replacement ? lowerFirst(service) : service}`;
export const arrive = ({ arrives, minutesLate }: Pick<Times, "arrives" | "minutesLate">) => `Arrive ${formatTime(arrives)} - ${late(minutesLate)}`;

export const switchedTo = (journey: SwitchedJourney) =>
  journey.paid ? `Ticket bought. You’ve switched to the ${serviceAt(journey)} for today` : `You’ve switched to the ${vehicleAt(journey)} for today`;
export const yourJourney = (journey: SwitchedJourney) => `Your journey: ${vehicleAt(journey)}`;
export const stillHaveTicket = ({ service }: SwitchedJourney) => `You’ll still have your ${service} ticket.`;

export const RUNNING_AGAIN = "Running again";
export const tripRunningAgain = ({ name }: Trip) => `${name} is running again`;
export const nowLeaves = (trip: Trip) => `${trainTime(trip)} now leaves at ${formatTime(trip.update.notInRecord.newDeparture)}.`;
export const trainRunningAgain = (trip: Trip) => `${yourTrain(trip)} is running again`;
export const trainRunning = (trip: TripNow) => `${vehicleAt(trip.train)} is running, arrive ${formatTime(stayOnTrain(trip).arrives)}`;
export const arriveSooner = (trip: TripNow) => `Arrive ${formatTime(stayOnTrain(trip).arrives)} - ${trip.sooner} min sooner`;

export const originalTrain = ({ train }: Pick<Trip, "train">) => `${formatTime(train.departs)} ${train.line} ${vehicle(train.mode)}`;
export const originalArrival = (trip: TripNow) => arrive(stayOnTrain(trip));
/** The name of a Switch back button, which says what it goes back to. */
export const switchBackTo = ({ train }: Pick<Trip, "train">) => `Switch back to the ${vehicleAt(train)}`;
export const switchedBack = ({ train }: Pick<Trip, "train">) => `You’ve switched back to the ${vehicleAt(train)}`;

export const notStepFree = (count: number) =>
  count === 1 ? "There is 1 other journey, but it may not be step free." : `There are ${count} other journeys, but they may not be step free.`;

export const stepFreeWords = (stepFree: boolean) => (stepFree ? "Step free" : "Step free not confirmed");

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

export const needsChosen = (count: number) => (count === 0 ? "None chosen" : `${count} chosen`);

export const sentAgo = (sentAt: number, clock: number) => (sentAt === clock ? "now" : `${clock - sentAt} min ago`);
export const newAlerts = (count: number) => `${count} new ${count === 1 ? "alert" : "alerts"}`;

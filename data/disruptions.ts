import type { Mode } from "./network";
import type { Ticket } from "./sample";

/*
 * Sample disruptions for the proposed update. Everything here is made up.
 *
 * What a disruption record holds and what it doesn't are kept as two types on purpose.
 * The second one, `NotInRecordYet`, is a list of questions for engineering.
 */

export type DisruptionRecord = {
  lines: readonly string[];
  stops: readonly string[];
  startsAt: number;
  /** The estimated end time. */
  endsAround: number;
  reason: string;
};

/** What the screens also need. Where each of these would come from hasn't been decided. */
export type NotInRecordYet = {
  minutesLate: number;
  newDeparture: number;
  issuedBy: string;
  updatedAt: number;
  /** For their own train and each other journey, by id. False when it can't be confirmed. */
  stepFree: Readonly<Record<string, boolean>>;
  /** The stop the replacement bus leaves from. */
  busLeavesFrom: string;
  alertSent: boolean;
};

/** The ticketing system's answer. The app only shows it, and never works it out. */
export type TicketAnswer = { valid: true } | { valid: false; price: number };

export type OtherJourney = {
  id: string;
  service: string;
  mode: Mode;
  /** Replaces the service that's disrupted. */
  replacement: boolean;
  onUsualLine: boolean;
  changes: number;
  departs: number;
  arrives: number;
  ticket: TicketAnswer;
};

/** Everything known about a trip at one moment. */
export type Update = {
  record: DisruptionRecord;
  notInRecord: NotInRecordYet;
  otherJourneys: readonly OtherJourney[];
  nextDepartures: readonly number[];
};

/** The disruption starts, then its end time can change, then it's over. */
export const phases = ["start", "changed", "ended"] as const;
export type Phase = (typeof phases)[number];

export type AffectedTrip = {
  id: string;
  from: string;
  to: string;
  /** Their own train, at its normal times. */
  train: { line: string; mode: Mode; departs: number; arrives: number; ticket: TicketAnswer };
  updates: { start: Update } & Partial<Record<Phase, Update>>;
};

/** The id for someone's own train in `stepFree`. */
export const OWN_TRAIN = "stay";

const at = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};
const times = (...list: string[]) => list.map(at);

const valid: TicketAnswer = { valid: true };
const needsTicket: TicketAnswer = { valid: false, price: 2.8 };

const replacementBus = (departs: string, arrives: string): OtherJourney => ({
  id: "replacementBus",
  service: "Replacement bus",
  mode: "bus",
  replacement: true,
  onUsualLine: true,
  changes: 0,
  departs: at(departs),
  arrives: at(arrives),
  ticket: valid,
});

const otherService = (id: string, service: string, mode: Mode, departs: string, arrives: string, ticket: TicketAnswer): OtherJourney => ({
  id,
  service,
  mode,
  replacement: false,
  onUsualLine: false,
  changes: 0,
  departs: at(departs),
  arrives: at(arrives),
  ticket,
});

const hillLine = otherService("hillLine", "Hill Line train", "rail", "08:00", "08:30", valid);
const coastBus = replacementBus("07:50", "08:25");

const coastRecord: DisruptionRecord = {
  lines: ["Coast Line"],
  stops: ["Northquay", "Fenwick Park", "Eastgate", "Harbour Central"],
  startsAt: at("07:32"),
  endsAround: at("08:30"),
  reason: "Signal failure",
};

const coastStart: Update = {
  record: coastRecord,
  notInRecord: {
    minutesLate: 40,
    newDeparture: at("08:27"),
    issuedBy: "Tidewater Transit",
    updatedAt: at("07:32"),
    stepFree: { [OWN_TRAIN]: true, replacementBus: false, hillLine: true, bus7: true },
    busLeavesFrom: "Northquay",
    alertSent: true,
  },
  otherJourneys: [coastBus, hillLine, otherService("bus7", "Bus 7", "bus", "07:45", "08:15", needsTicket)],
  nextDepartures: times("08:27", "08:42", "08:57"),
};

const homeToWork: AffectedTrip = {
  id: "homeToWork",
  from: "Northquay",
  to: "Harbour Central",
  train: { line: "Coast Line", mode: "rail", departs: at("07:47"), arrives: at("08:05"), ticket: valid },
  updates: {
    start: coastStart,
    changed: {
      record: { ...coastRecord, endsAround: at("09:00") },
      notInRecord: { ...coastStart.notInRecord, minutesLate: 70, newDeparture: at("08:57"), updatedAt: at("07:44") },
      otherJourneys: [coastBus, hillLine, otherService("bus7", "Bus 7", "bus", "08:00", "08:30", needsTicket)],
      nextDepartures: times("08:57", "09:12", "09:27"),
    },
    ended: {
      record: { ...coastRecord, endsAround: at("07:45") },
      notInRecord: { ...coastStart.notInRecord, minutesLate: 8, newDeparture: at("07:55"), updatedAt: at("07:45") },
      otherJourneys: [],
      nextDepartures: times("07:55", "08:02", "08:17"),
    },
  },
};

/** The same trip with something different at the start, and nothing that happens next. */
const homeToWorkWith = (changes: Partial<Update>): AffectedTrip => ({ ...homeToWork, updates: { start: { ...coastStart, ...changes } } });

const valleyRecord: DisruptionRecord = {
  lines: ["Valley Line"],
  stops: [],
  startsAt: at("07:36"),
  endsAround: at("08:15"),
  reason: "Broken down train",
};

/*
 * In a real network one broken down train would affect both of these trips. Each has its
 * own record, naming only its own two stops, so a situation can show one without the other.
 */
const gym: AffectedTrip = {
  id: "gym",
  from: "Harbour Central",
  to: "University",
  train: { line: "Valley Line", mode: "rail", departs: at("07:53"), arrives: at("07:59"), ticket: valid },
  updates: {
    start: {
      record: { ...valleyRecord, stops: ["Harbour Central", "University"] },
      notInRecord: {
        minutesLate: 15,
        newDeparture: at("08:08"),
        issuedBy: "Tidewater Transit",
        updatedAt: at("07:36"),
        stepFree: { [OWN_TRAIN]: true, replacementBus: false, bus18: true },
        busLeavesFrom: "Harbour Central",
        alertSent: true,
      },
      otherJourneys: [replacementBus("07:50", "08:08"), otherService("bus18", "Bus 18", "bus", "07:48", "08:05", needsTicket)],
      nextDepartures: times("08:08", "08:28", "08:48"),
    },
  },
};

const riversideToMillbrook: AffectedTrip = {
  id: "riversideToMillbrook",
  from: "Riverside",
  to: "Millbrook",
  train: { line: "Valley Line", mode: "rail", departs: at("07:49"), arrives: at("08:11"), ticket: valid },
  updates: {
    start: {
      record: { ...valleyRecord, stops: ["Riverside", "Millbrook"] },
      notInRecord: {
        minutesLate: 15,
        newDeparture: at("08:04"),
        issuedBy: "Tidewater Transit",
        updatedAt: at("07:36"),
        stepFree: { [OWN_TRAIN]: true, replacementBus: false, bus33: true },
        busLeavesFrom: "Riverside",
        alertSent: true,
      },
      otherJourneys: [replacementBus("07:52", "08:20"), otherService("bus33", "Bus 33", "bus", "07:50", "08:16", needsTicket)],
      nextDepartures: times("08:04", "08:24", "08:44"),
    },
  },
};

export const situationIds = ["none", "one", "two", "recent", "others", "noRoutes", "twoOneNoRoutes", "noStepFree", "later"] as const;
export type SituationId = (typeof situationIds)[number];

export type Situation = {
  id: SituationId;
  title: string;
  clock: number;
  trips: readonly AffectedTrip[];
  /** Whether Bus 3 and Bus 21 have problems too. */
  otherRoutesAffected: boolean;
};

const situation = (id: SituationId, title: string, trips: AffectedTrip[], changes: Partial<Situation> = {}): Situation => ({
  id,
  title,
  clock: at("07:40"),
  trips,
  otherRoutesAffected: true,
  ...changes,
});

const noRoutes = homeToWorkWith({ otherJourneys: [] });

/** What the demo controls can show, in order. */
export const situations: readonly Situation[] = [
  situation("none", "No disruption", [], { otherRoutesAffected: false }),
  situation("one", "One saved trip is disrupted", [homeToWork]),
  situation("two", "Two saved trips are disrupted", [homeToWorkWith({}), gym]),
  situation("recent", "A recent trip is disrupted", [riversideToMillbrook]),
  situation("others", "Only other routes are disrupted", []),
  situation("noRoutes", "No alternative routes", [noRoutes]),
  situation("twoOneNoRoutes", "Two trips, one with no alternative routes", [noRoutes, gym]),
  situation("noStepFree", "No step free journeys", [
    homeToWorkWith({
      otherJourneys: [coastBus, hillLine],
      notInRecord: { ...coastStart.notInRecord, stepFree: { [OWN_TRAIN]: true, replacementBus: false, hillLine: false } },
    }),
  ]),
  situation(
    "later",
    "The train leaves in more than an hour",
    [
      homeToWorkWith({
        record: { ...coastRecord, startsAt: at("06:25") },
        notInRecord: { ...coastStart.notInRecord, updatedAt: at("06:25"), alertSent: false },
      }),
    ],
    { clock: at("06:30") },
  ),
];

export const findSituation = (id: SituationId) => situations.find((each) => each.id === id) as Situation;

/** The clock moves on when something happens. */
export const phaseClocks: Partial<Record<Phase, number>> = { changed: at("07:44"), ended: at("07:45") };

/** Sam's pass only covers Coast Line, so trips on Valley Line need this for "Ticket valid" to be true. */
export const valleyDayTicket: Omit<Ticket, "id"> = {
  type: "Day ticket",
  route: "Valley Line",
  lines: ["Valley Line"],
  ends: "Ends at midnight",
  active: true,
};

/** Sam's usual line, and the lines known to be step free. Used when planning a journey. */
export const usualLine = "Coast Line";
export const stepFreeLines: readonly string[] = ["Coast Line", "Valley Line", "Bus 12"];

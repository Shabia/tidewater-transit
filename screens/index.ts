import type { Dispatch, ReactNode } from "react";
import { person } from "@/data/sample";
import type { Action, AppState } from "@/lib/app-state";
import { findTrip } from "@/lib/my-trips";
import type { ProposedAction, ProposedState } from "@/lib/proposed-state";
import type { Version } from "@/lib/prototype";
import { Account } from "./account";
import { PaymentCard, PersonalDetails } from "./account-details";
import { Buy } from "./buy";
import { Details } from "./details";
import { Help } from "./help";
import { Home } from "./home";
import { NetworkStatus } from "./network-status";
import { Notifications } from "./notifications";
import { Pay } from "./pay";
import { Plan } from "./plan";
import { ProposedAccount } from "./proposed/account";
import { InAppAlert } from "./proposed/alerts";
import { CheckAndPay } from "./proposed/check-and-pay";
import { Disruption, SwitchBar } from "./proposed/disruption";
import { ProposedHome } from "./proposed/home";
import { ProposedNetworkStatus } from "./proposed/network-status";
import { ProposedNotifications } from "./proposed/notifications";
import { ProposedPlan } from "./proposed/plan";
import { ProposedResults } from "./proposed/results";
import { TravelNeeds } from "./proposed/travel-needs";
import { YourJourney } from "./proposed/your-journey";
import { Results } from "./results";
import { SavedTrips } from "./saved-trips";
import { Ticket } from "./ticket";
import { Tickets } from "./tickets";
import type { ScreenName, ScreenOf } from "./types";

type Props<Name extends ScreenName, State, Act> = { screen: ScreenOf<Name>; state: State; dispatch: Dispatch<Act> };

type Entry<Name extends ScreenName, State, Act> = {
  title: string | ((screen: ScreenOf<Name>, state: State) => string);
  /** The name in the browser's title, when the heading doesn't say which screen this is. */
  pageTitle?: string;
  Body: (props: Props<Name, State, Act>) => ReactNode;
  /** Fixed to the bottom of the screen, above the tabs. */
  Bar?: (props: Props<Name, State, Act>) => ReactNode;
  /** Nothing in it to tab to, so the screen itself takes focus. Otherwise a keyboard can't scroll it. */
  readOnly?: boolean;
  /** A smaller line above the title. */
  greeting?: string;
};

/** Every version has Home. The others can be left out of a version that doesn't have them. */
type Screens<State, Act> = { home: Entry<"home", State, Act> } & { [Name in ScreenName]?: Entry<Name, State, Act> };

const current: Screens<AppState, Action> = {
  home: { greeting: "Good morning,", title: person.firstName, pageTitle: "Home", Body: Home },
  plan: { title: "Plan a journey", Body: Plan },
  results: { title: "Journeys", Body: Results },
  details: { title: "Journey details", Body: Details },
  tickets: { title: "Tickets", Body: Tickets },
  buy: { title: "Buy a ticket", Body: Buy },
  pay: { title: "Check and pay", Body: Pay },
  ticket: { title: ({ id }, state) => state.tickets.find((ticket) => ticket.id === id)?.type ?? "Ticket", Body: Ticket, readOnly: true },
  account: { title: "Account", Body: Account },
  personalDetails: { title: "Personal details", Body: PersonalDetails, readOnly: true },
  savedTrips: { title: "Saved trips", Body: SavedTrips },
  notifications: { title: "Notifications", Body: Notifications },
  paymentCard: { title: "Payment card", Body: PaymentCard, readOnly: true },
  help: { title: "Help and contact", Body: Help },
  networkStatus: { title: "Network status", Body: NetworkStatus, readOnly: true },
};

/** Starts as a copy of the current version, then changes and adds to it. */
const proposed: Screens<ProposedState, ProposedAction> = {
  ...current,
  home: { ...current.home, Body: ProposedHome },
  plan: { title: "Plan a journey", Body: ProposedPlan },
  results: { title: "Journeys", Body: ProposedResults },
  account: { title: "Account", Body: ProposedAccount },
  notifications: { title: "Notifications", Body: ProposedNotifications },
  travelNeeds: { title: "Travel needs", Body: TravelNeeds },
  networkStatus: { title: "Network status", Body: ProposedNetworkStatus, readOnly: true },
  disruption: { title: ({ tripId }, state) => findTrip(state, tripId)?.name ?? "Your trip", Body: Disruption, Bar: SwitchBar },
  yourJourney: { title: "Your journey", Body: YourJourney },
  checkAndPay: { title: "Check and pay", Body: CheckAndPay },
};

const screens = { current, proposed };

type Top<State, Act> = (props: { state: State; dispatch: Dispatch<Act> }) => ReactNode;
/** What goes above the body of every screen. */
const tops: Partial<Record<Version, Top<ProposedState, ProposedAction>>> = { proposed: InAppAlert };

export const hasScreen = (version: Version, name: ScreenName) => screens[version][name] !== undefined;

/** The title, body and settings for whichever screen is open. */
export function lookUpScreen<Name extends ScreenName>(version: Version, screen: ScreenOf<Name>, state: AppState) {
  // Each version is only ever given its own state.
  const entry = (screens[version][screen.name] ?? screens[version].home) as unknown as Entry<Name, AppState, ProposedAction>;
  const { title: entryTitle, pageTitle, Body, Bar, readOnly = false, greeting } = entry;
  const Top = tops[version] as Top<AppState, ProposedAction> | undefined;
  const title = typeof entryTitle === "function" ? entryTitle(screen, state) : entryTitle;
  return { title, pageTitle: pageTitle ?? title, Body, Bar, Top, readOnly, greeting };
}

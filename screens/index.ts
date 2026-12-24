import type { ComponentType } from "react";
import { person } from "@/data/sample";
import type { AppState } from "@/lib/app-state";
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
import { Results } from "./results";
import { SavedTrips } from "./saved-trips";
import { Ticket } from "./ticket";
import { Tickets } from "./tickets";
import type { ScreenName, ScreenOf, ScreenProps } from "./types";

type Entry<Name extends ScreenName> = {
  title: string | ((screen: ScreenOf<Name>, state: AppState) => string);
  /** The name in the browser's title, when the heading doesn't say which screen this is. */
  pageTitle?: string;
  Body: ComponentType<ScreenProps<Name>>;
  /** Nothing in it to tab to, so the screen itself takes focus. Otherwise a keyboard can't scroll it. */
  readOnly?: boolean;
  /** A smaller line above the title. */
  greeting?: string;
};

/** Every version has Home. The others can be left out of a version that doesn't have them. */
type Screens = { home: Entry<"home"> } & { [Name in ScreenName]?: Entry<Name> };

const current: Screens = {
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

/** Starts as a copy of the current version. Put changed and new screens here, after the copy. */
const proposed: Screens = { ...current };

const screens: Record<Version, Screens> = { current, proposed };

export const hasScreen = (version: Version, name: ScreenName) => screens[version][name] !== undefined;

/** The title, body and settings for whichever screen is open. */
export function lookUpScreen<Name extends ScreenName>(version: Version, screen: ScreenOf<Name>, state: AppState) {
  const { title: entryTitle, pageTitle, Body, readOnly = false, greeting } = (screens[version][screen.name] ??
    screens[version].home) as unknown as Entry<Name>;
  const title = typeof entryTitle === "function" ? entryTitle(screen, state) : entryTitle;
  return { title, pageTitle: pageTitle ?? title, Body, readOnly, greeting };
}

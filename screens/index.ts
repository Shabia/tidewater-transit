import type { ComponentType } from "react";
import { person } from "@/data/sample";
import type { AppState } from "@/lib/app-state";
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
  Body: ComponentType<ScreenProps<Name>>;
  /** Nothing in it to tab to, so the screen itself takes focus. Otherwise a keyboard can't scroll it. */
  readOnly?: boolean;
  /** Has the tall header. */
  hero?: boolean;
};

const screens: { [Name in ScreenName]: Entry<Name> } = {
  home: { title: `Good morning, ${person.firstName}`, Body: Home, hero: true },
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

/** The title, body and settings for whichever screen is open. */
export function lookUpScreen<Name extends ScreenName>(screen: ScreenOf<Name>, state: AppState) {
  const { title, Body, readOnly = false, hero = false } = screens[screen.name] as unknown as Entry<Name>;
  return { title: typeof title === "function" ? title(screen, state) : title, Body, readOnly, hero };
}

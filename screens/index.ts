import type { ComponentType } from "react";
import { person } from "@/data/sample";
import type { Screen } from "@/lib/app-state";
import { Home } from "./home";
import { NotBuiltYet } from "./not-built-yet";
import type { ScreenProps } from "./types";

export const screens: Record<Screen["name"], { title: string; Body: ComponentType<ScreenProps> }> = {
  home: { title: `Good morning, ${person.firstName}`, Body: Home },
  plan: { title: "Plan a journey", Body: NotBuiltYet },
  results: { title: "Journeys", Body: NotBuiltYet },
  tickets: { title: "Tickets", Body: NotBuiltYet },
  account: { title: "Account", Body: NotBuiltYet },
  savedTrips: { title: "Saved trips", Body: NotBuiltYet },
  networkStatus: { title: "Network status", Body: NotBuiltYet },
};

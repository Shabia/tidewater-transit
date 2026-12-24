import type { Dispatch } from "react";
import type { Action, AppState, Screen } from "@/lib/app-state";
import type { ProposedAction, ProposedState } from "@/lib/proposed-state";

export type ScreenName = Screen["name"];
export type ScreenOf<Name extends ScreenName> = Extract<Screen, { name: Name }>;
export type ScreenProps<Name extends ScreenName> = {
  screen: ScreenOf<Name>;
  state: AppState;
  dispatch: Dispatch<Action>;
};

/** The same, for screens that are only in the proposed update. */
export type ProposedProps<Name extends ScreenName> = {
  screen: ScreenOf<Name>;
  state: ProposedState;
  dispatch: Dispatch<ProposedAction>;
};

import type { Dispatch } from "react";
import type { Action, AppState, Screen } from "@/lib/app-state";

export type ScreenName = Screen["name"];
export type ScreenOf<Name extends ScreenName> = Extract<Screen, { name: Name }>;
export type ScreenProps<Name extends ScreenName> = {
  screen: ScreenOf<Name>;
  state: AppState;
  dispatch: Dispatch<Action>;
};

import type { Dispatch } from "react";
import type { Action, AppState, Screen } from "@/lib/app-state";

export type ScreenProps = { screen: Screen; state: AppState; dispatch: Dispatch<Action> };

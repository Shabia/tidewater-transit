import { findJourneys } from "@/lib/find-journeys";
import { applyNeeds } from "@/lib/travel-needs";
import { Results } from "../results";
import type { ProposedProps } from "../types";
import { NoStepFree, OnlyStepFree } from "./step-free";

/** Results, with the person's travel needs applied. */
export function ProposedResults({ screen, state, dispatch }: ProposedProps<"results">) {
  const { shown, total, filtered } = applyNeeds(findJourneys(screen.from, screen.to, screen.time), state.settings.needs, screen.showAll);
  const showAll = () => dispatch({ type: "showAllJourneys" });
  const hidesSome = filtered && shown.length < total;
  const Note = shown.length === 0 ? NoStepFree : OnlyStepFree;
  return (
    <Results
      screen={screen}
      state={state}
      dispatch={dispatch}
      journeys={shown}
      note={hidesSome && <Note total={total} onShowAll={showAll} />}
    />
  );
}

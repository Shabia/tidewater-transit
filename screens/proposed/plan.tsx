import { isSameTrip } from "@/lib/app-state";
import { myTrips } from "@/lib/my-trips";
import { clockFor } from "@/lib/proposed-state";
import { Plan } from "../plan";
import type { ProposedProps } from "../types";

/** Plan, except that a saved trip that's disrupted opens its own page. Its journeys would say it's on time. */
export function ProposedPlan({ state, dispatch }: ProposedProps<"plan">) {
  const clock = clockFor(state.demo);
  return (
    <Plan
      state={state}
      dispatch={dispatch}
      clock={clock}
      onOpenTrip={(saved) => {
        const trip = myTrips(state).find((each) => isSameTrip(each, saved));
        const { from, to } = saved;
        if (trip) dispatch({ type: "openTrip", tripId: trip.id });
        else dispatch({ type: "open", screen: { name: "results", from, to, day: "Today", time: clock } });
      }}
    />
  );
}

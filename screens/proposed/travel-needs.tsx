import { TitledCard } from "@/components/ui/layout";
import type { IconName } from "@/components/ui/icon";
import { ScreenBody } from "@/components/ui/section";
import { TickList } from "@/components/ui/tick-list";
import type { NeedId } from "@/lib/settings";
import type { ProposedProps } from "../types";

type Options = readonly { id: NeedId; title: string; icon: IconName }[];

const journeys: Options = [
  { id: "stepFree", title: "Only show step free journeys", icon: "stepFree" },
  { id: "usualLine", title: "Put my usual line first", icon: "rail" },
  { id: "fewerChanges", title: "Fewer changes", icon: "direct" },
  { id: "lessWalking", title: "Less walking", icon: "walk" },
];

const stations: Options = [
  { id: "staff", title: "Staff to help", icon: "person" },
  { id: "toilets", title: "Toilets", icon: "toilets" },
  { id: "cardMachines", title: "Machines that take cards", icon: "card" },
  { id: "cashMachines", title: "Machines that take cash", icon: "cash" },
];

/** What someone needs from a journey or a station. */
export function TravelNeeds({ state, dispatch }: ProposedProps<"travelNeeds">) {
  const { needs } = state.settings;
  const tick = (id: NeedId, on: boolean) => dispatch({ type: "setNeed", id, on });
  return (
    <ScreenBody>
      <TitledCard title="Journeys" detail="When you plan, and during disruptions">
        <TickList label="Journeys" options={journeys} ticked={needs} onTick={tick} />
      </TitledCard>
      <TitledCard title="Stations" detail="Tell me which ones have these">
        <TickList label="Stations" options={stations} ticked={needs} onTick={tick} />
      </TitledCard>
    </ScreenBody>
  );
}

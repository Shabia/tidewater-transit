import { stepFreeLines, usualLine } from "@/data/disruptions";
import type { Journey } from "./find-journeys";
import { first, sortBy } from "./order";
import type { TravelNeeds } from "./settings";

const isStepFree = ({ legs }: Journey) => legs.every(({ line }) => stepFreeLines.includes(line));
const usesUsualLine = ({ legs }: Journey) => legs.some(({ line }) => line === usualLine);

/** Applies someone's travel needs to the results when they plan a journey. */
export function applyNeeds(journeys: readonly Journey[], needs: TravelNeeds, showAll = false) {
  const filtered = needs.stepFree && !showAll;
  const shown = sortBy(
    filtered ? journeys.filter(isStepFree) : journeys,
    first(usesUsualLine, needs.usualLine),
    ({ legs }) => (needs.fewerChanges ? legs.length : 0),
  );
  return { shown, total: journeys.length, filtered };
}

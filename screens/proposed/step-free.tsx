import { Button } from "@/components/ui/button";
import { Card, SpreadOut } from "@/components/ui/layout";
import { Text } from "@/components/ui/text";
import * as words from "@/lib/words";

type StepFreeProps = { total: number; onShowAll: () => void };

/** Under a list that's missing some journeys. */
export const OnlyStepFree = ({ total, onShowAll }: StepFreeProps) => (
  <SpreadOut>
    <Text>Only showing step free journeys</Text>
    <Button kind="inline" onClick={onShowAll}>
      Show all {total}
    </Button>
  </SpreadOut>
);

/** In place of a list, when none of the journeys are step free. */
export const NoStepFree = ({ total, onShowAll }: StepFreeProps) => (
  <Card>
    <Text bold>No step free routes available</Text>
    <Text>{words.notStepFree(total)}</Text>
    <Button kind="inline" onClick={onShowAll}>
      Show all journeys
    </Button>
  </Card>
);

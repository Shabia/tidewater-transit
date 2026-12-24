import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/fields";
import { Group } from "@/components/ui/layout";
import { Text } from "@/components/ui/text";
import { Toggle } from "@/components/ui/toggle";
import { findSituation, situations } from "@/data/disruptions";
import { hasNextStep, hasTwoTrips, type Demo, type LockStyle, type PhoneView } from "@/lib/proposed-state";

const views: { id: PhoneView; title: string }[] = [
  { id: "app", title: "App" },
  { id: "lockScreen", title: "Lock screen" },
  { id: "homeScreen", title: "Phone home screen" },
];

const styles: { id: LockStyle; title: string }[] = [
  { id: "iphone", title: "iPhone" },
  { id: "android", title: "Android" },
];

const idOf = <Id extends string>(options: readonly { id: Id; title: string }[], title: string) =>
  (options.find((option) => option.title === title) ?? options[0]).id;
const titleOf = <Id extends string>(options: readonly { id: Id; title: string }[], id: Id) =>
  (options.find((option) => option.id === id) ?? options[0]).title;

export type DemoActions = {
  setSituation: (situation: Demo["situation"]) => void;
  changeEndTime: () => void;
  endDisruption: () => void;
  setView: (view: PhoneView) => void;
  setLockStyle: (style: LockStyle) => void;
};

/** Sets up what the proposed update shows. For whoever is testing the prototype, so it's outside the app. */
export function DemoControls({ demo, actions }: { demo: Demo; actions: DemoActions }) {
  const { situation, phase, view, lockStyle } = demo;
  return (
    <Group gap={2}>
      <div>
        <SelectField
          small
          label="Situation"
          options={situations.map(({ title }) => title)}
          value={findSituation(situation).title}
          onChange={(title) => actions.setSituation(idOf(situations, title))}
        />
        {situation === "noStepFree" && (
          <Text size="small">Also turn on “Only show step free journeys” in Account, Travel needs.</Text>
        )}
      </div>
      {hasNextStep(demo) && (
        <Group label="What happens next">
          <Button kind="secondary" small unavailable={phase !== "start"} onClick={actions.changeEndTime}>
            End time changes
          </Button>
          <Button kind="secondary" small unavailable={phase === "ended"} onClick={actions.endDisruption}>
            Disruption ends
          </Button>
        </Group>
      )}
      <SelectField
        small
        label="Phone"
        options={views.map(({ title }) => title)}
        value={titleOf(views, view)}
        onChange={(title) => actions.setView(idOf(views, title))}
      />
      {view === "lockScreen" && hasTwoTrips(demo) && (
        <div>
          <Toggle label="Lock screen" options={styles} selected={lockStyle} onSelect={actions.setLockStyle} />
        </div>
      )}
    </Group>
  );
}

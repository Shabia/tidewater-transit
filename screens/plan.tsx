import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ShortcutChips } from "@/components/ui/chips";
import { SelectField, TimeField } from "@/components/ui/fields";
import { Columns, Group } from "@/components/ui/layout";
import { ScreenBody, Section } from "@/components/ui/section";
import { stops } from "@/data/network";
import type { SavedTrip } from "@/data/sample";
import type { Day, PlanForm } from "@/lib/app-state";
import { NOW, parseTime } from "@/lib/time";
import type { ScreenProps } from "./types";

const days: Day[] = ["Today", "Tomorrow"];

type PlanProps = Pick<ScreenProps<"plan">, "state" | "dispatch"> & {
  clock?: number;
  /** Opens a saved trip. Shows its journeys unless told otherwise. */
  onOpenTrip?: (trip: SavedTrip) => void;
};

export function Plan({ state, dispatch, clock = NOW, onOpenTrip }: PlanProps) {
  const showJourneys = ({ from, to }: SavedTrip) =>
    dispatch({ type: "open", screen: { name: "results", from, to, day: "Today", time: clock } });
  const { planForm: form, savedTrips } = state;
  const [errors, setErrors] = useState<{ to?: string; time?: string }>({});
  const toRef = useRef<HTMLElement>(null);
  const timeRef = useRef<HTMLElement>(null);

  const edit = (changes: Partial<PlanForm>) => {
    setErrors({});
    dispatch({ type: "editPlan", changes });
  };

  const findJourneys = () => {
    const sameStop = form.from === form.to;
    if (sameStop || !form.time) {
      setErrors({
        to: sameStop ? "Choose two different stops." : undefined,
        time: form.time ? undefined : "Choose a time.",
      });
      (sameStop ? toRef : timeRef).current?.focus();
      return;
    }
    const { from, to, day } = form;
    const time = parseTime(form.time);
    dispatch({ type: "open", screen: { name: "results", from, to, day, time: day === "Today" ? Math.max(time, clock) : time } });
  };

  const fields = (
    <Group gap={2}>
      <SelectField label="From" options={stops} value={form.from} onChange={(from) => edit({ from })} />
      <SelectField label="To" options={stops} value={form.to} onChange={(to) => edit({ to })} error={errors.to} inputRef={toRef} />
      <Button
        kind="secondary"
        icon="swap"
        onClick={() => {
          setErrors({});
          dispatch({ type: "swapPlan" });
        }}
      >
        Swap from and to
      </Button>
      <Columns>
        <SelectField label="Day" options={days} value={form.day} onChange={(day) => edit({ day: day as Day })} />
        <TimeField label="Leave after" value={form.time} onChange={(time) => edit({ time })} error={errors.time} inputRef={timeRef} />
      </Columns>
      <Button forward onClick={findJourneys}>Find journeys</Button>
    </Group>
  );

  return (
    <ScreenBody>
      {savedTrips.length > 0 && (
        <Section title="Saved trips">
          <ShortcutChips
            items={savedTrips.map((trip) => ({
              key: trip.id,
              label: trip.name,
              onClick: () => (onOpenTrip ?? showJourneys)(trip),
            }))}
          />
        </Section>
      )}
      <Section title="New journey">{fields}</Section>
    </ScreenBody>
  );
}

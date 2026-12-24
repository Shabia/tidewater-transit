import { Button } from "@/components/ui/button";
import { ChoiceList } from "@/components/ui/choice-list";
import { SelectField } from "@/components/ui/fields";
import { Group } from "@/components/ui/layout";
import { ScreenBody } from "@/components/ui/section";
import { stops } from "@/data/network";
import { formatPrice, ticketOptions } from "@/lib/tickets";
import type { ScreenProps } from "./types";

export function Buy({ screen, dispatch }: ScreenProps<"buy">) {
  const { from, to, type, journey } = screen;
  const options = ticketOptions(screen);
  // Changing a stop means the journey they came from no longer applies.
  const changeStops = (changes: { from?: string; to?: string }) =>
    dispatch({ type: "editPurchase", changes: { ...changes, journey: null } });

  return (
    <ScreenBody>
      <Group gap={2}>
        <SelectField label="From" options={stops} value={from} onChange={(value) => changeStops({ from: value })} />
        <SelectField
          label="To"
          options={stops}
          value={to}
          onChange={(value) => changeStops({ to: value })}
          error={from === to ? "Choose two different stops." : undefined}
          announceError
        />
      </Group>
      {options.length > 0 && (
        <>
          <ChoiceList
            label="Ticket type"
            choices={options.map((option) => ({
              value: option.type,
              title: option.type,
              detail: option.covers,
              end: formatPrice(option.price),
            }))}
            value={type}
            onChange={(value) => dispatch({ type: "editPurchase", changes: { type: value } })}
          />
          <Button forward onClick={() => dispatch({ type: "open", screen: { name: "pay", from, to, type, journey } })}>Continue</Button>
        </>
      )}
    </ScreenBody>
  );
}

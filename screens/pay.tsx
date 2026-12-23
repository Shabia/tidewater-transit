import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/layout";
import { RowList } from "@/components/ui/row-list";
import { ScreenBody, Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { paymentCard } from "@/data/sample";
import { chosenOption, formatPrice } from "@/lib/tickets";
import type { ScreenProps } from "./types";

export function Pay({ screen, dispatch }: ScreenProps<"pay">) {
  const option = chosenOption(screen);
  if (!option) return null;
  return (
    <ScreenBody>
      <Section title="Your ticket">
        <Card>
          <Text strong>{option.type}</Text>
          <Text secondary>
            {screen.from} to {screen.to}
          </Text>
          <Text secondary>{option.covers}</Text>
          <Text size="large">{formatPrice(option.price)}</Text>
        </Card>
      </Section>
      <Section title="Pay with">
        <RowList rows={[{ key: "card", icon: "card", title: paymentCard, detail: "Sample card. No money is taken." }]} />
      </Section>
      <Button onClick={() => dispatch({ type: "pay" })}>Pay {formatPrice(option.price)}</Button>
    </ScreenBody>
  );
}

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/layout";
import { RowList } from "@/components/ui/row-list";
import { ScreenBody, Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { paymentCard } from "@/data/sample";
import { chosenOption, formatPrice, type TicketOption } from "@/lib/tickets";
import type { ScreenProps } from "./types";

type CheckTicketProps = { from: string; to: string; option: TicketOption; button: string; onPay: () => void };

/** What they're buying and how they'll pay. */
export function CheckTicket({ from, to, option, button, onPay }: CheckTicketProps) {
  return (
    <ScreenBody>
      <Section title="Your ticket">
        <Card>
          <Text strong>{option.type}</Text>
          <Text secondary>
            {from} to {to}
          </Text>
          <Text secondary>{option.covers}</Text>
          <Text size="large">{formatPrice(option.price)}</Text>
        </Card>
      </Section>
      <Section title="Pay with">
        <RowList rows={[{ key: "card", icon: "card", title: paymentCard, detail: "Sample card. No money is taken." }]} />
      </Section>
      <Button onClick={onPay}>{button}</Button>
    </ScreenBody>
  );
}

export function Pay({ screen, dispatch }: ScreenProps<"pay">) {
  const option = chosenOption(screen);
  if (!option) return null;
  const { from, to } = screen;
  return <CheckTicket from={from} to={to} option={option} button={`Pay ${formatPrice(option.price)}`} onPay={() => dispatch({ type: "pay" })} />;
}

import { Button } from "@/components/ui/button";
import { ScreenBody, Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import type { ScreenProps } from "./types";

export function Help({ dispatch }: ScreenProps<"help">) {
  return (
    <ScreenBody>
      <Section title="Contact support">
        <Text>Call or message the support team about your journey.</Text>
      </Section>
      <Section title="Refunds">
        <Text>Refunds are handled by the ticketing team on a separate website.</Text>
      </Section>
      <Section title="Delays">
        <Text>Check Network status for all lines and routes.</Text>
        <Button kind="secondary" forward onClick={() => dispatch({ type: "open", screen: { name: "networkStatus" } })}>
          Open network status
        </Button>
      </Section>
    </ScreenBody>
  );
}

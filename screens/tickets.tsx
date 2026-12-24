import { Button } from "@/components/ui/button";
import { Group } from "@/components/ui/layout";
import { ScreenBody } from "@/components/ui/section";
import { TicketCard } from "@/components/ui/tap-card";
import type { ScreenProps } from "./types";

export function Tickets({ state, dispatch }: ScreenProps<"tickets">) {
  const { from, to } = state.planForm;
  return (
    <ScreenBody>
      <Group>
        {state.tickets.map(({ id, type, route, active, ends }) => (
          <TicketCard
            key={id}
            type={type}
            route={route}
            status={active ? ends : "Not used yet"}
            onClick={() => dispatch({ type: "open", screen: { name: "ticket", id } })}
          />
        ))}
      </Group>
      <Button forward onClick={() => dispatch({ type: "open", screen: { name: "buy", from, to, type: "Single", journey: null } })}>
        Buy a ticket
      </Button>
    </ScreenBody>
  );
}

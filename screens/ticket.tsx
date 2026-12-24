import { SampleCode } from "@/components/custom/sample-code";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/layout";
import { RowList } from "@/components/ui/row-list";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { joinLines } from "@/lib/tickets";
import type { ScreenProps } from "./types";

export function Ticket({ screen, state, dispatch }: ScreenProps<"ticket">) {
  const ticket = state.tickets.find(({ id }) => id === screen.id);
  if (!ticket) return null;
  return (
    <ScreenBody>
      <Card ribbon>
        {ticket.active ? (
          <SampleCode seed={ticket.id} />
        ) : (
          <>
            <Text strong>Not used yet</Text>
            <Text secondary>Activate it just before you travel.</Text>
          </>
        )}
      </Card>
      {!ticket.active && (
        <Button onClick={() => dispatch({ type: "activateTicket", id: ticket.id })}>Activate ticket</Button>
      )}
      <RowList
        rows={[
          { key: "route", title: "Route", detail: ticket.route },
          { key: "lines", title: "Valid on", detail: joinLines(ticket.lines) },
          { key: "ends", title: "When it ends", detail: ticket.ends },
        ]}
      />
    </ScreenBody>
  );
}

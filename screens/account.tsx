import { LinkList } from "@/components/ui/link-list";
import { ScreenBody } from "@/components/ui/section";
import { paymentCard, person } from "@/data/sample";
import type { Screen } from "@/lib/app-state";
import { notificationChoices } from "./notifications";
import type { ScreenProps } from "./types";

export function Account({ state, dispatch }: ScreenProps<"account">) {
  const open = (screen: Screen) => () => dispatch({ type: "open", screen });
  const setting = notificationChoices.find(({ value }) => value === state.notifications);
  return (
    <ScreenBody>
      <LinkList
        items={[
          { key: "me", icon: "account", title: "Personal details", detail: person.name, onClick: open({ name: "personalDetails" }) },
          { key: "saved", icon: "saved", title: "Saved trips", detail: `${state.savedTrips.length} saved`, onClick: open({ name: "savedTrips" }) },
          { key: "notifications", icon: "notifications", title: "Notifications", detail: setting?.title, onClick: open({ name: "notifications" }) },
          { key: "card", icon: "card", title: "Payment card", detail: paymentCard, onClick: open({ name: "paymentCard" }) },
          { key: "help", icon: "info", title: "Help and contact", onClick: open({ name: "help" }) },
        ]}
      />
    </ScreenBody>
  );
}

import { LinkList, type LinkListItem } from "@/components/ui/link-list";
import { ScreenBody } from "@/components/ui/section";
import { paymentCard, person } from "@/data/sample";
import type { Screen } from "@/lib/app-state";
import { notificationChoices } from "./notifications";
import type { ScreenProps } from "./types";

type AccountProps = ScreenProps<"account"> & {
  /** What to say beside Notifications, if it isn't the app's one setting. */
  notificationSetting?: string;
  afterNotifications?: readonly LinkListItem[];
};

export function Account({ state, dispatch, notificationSetting, afterNotifications = [] }: AccountProps) {
  const open = (screen: Screen) => () => dispatch({ type: "open", screen });
  const setting = notificationChoices.find(({ value }) => value === state.notifications);
  return (
    <ScreenBody>
      <LinkList
        items={[
          { key: "me", icon: "account", title: "Personal details", detail: person.name, onClick: open({ name: "personalDetails" }) },
          { key: "saved", icon: "saved", title: "Saved trips", detail: `${state.savedTrips.length} saved`, onClick: open({ name: "savedTrips" }) },
          { key: "notifications", icon: "notifications", title: "Notifications", detail: notificationSetting ?? setting?.title, onClick: open({ name: "notifications" }) },
          ...afterNotifications,
          { key: "card", icon: "card", title: "Payment card", detail: paymentCard, onClick: open({ name: "paymentCard" }) },
          { key: "help", icon: "info", title: "Help and contact", onClick: open({ name: "help" }) },
        ]}
      />
    </ScreenBody>
  );
}

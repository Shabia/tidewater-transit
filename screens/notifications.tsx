import { ChoiceList } from "@/components/ui/choice-list";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import type { NotificationSetting } from "@/lib/app-state";
import type { ScreenProps } from "./types";

export const notificationChoices: { value: NotificationSetting; title: string; detail: string }[] = [
  { value: "push", title: "Push", detail: "Shown on your phone and in the app" },
  { value: "inApp", title: "In app only", detail: "Shown when you open the app" },
  { value: "off", title: "Off", detail: "No messages" },
];

export function Notifications({ state, dispatch }: ScreenProps<"notifications">) {
  return (
    <ScreenBody>
      <Text secondary>One setting for every message from Tidewater, including offers and news.</Text>
      <ChoiceList
        label="How to get messages"
        choices={notificationChoices}
        value={state.notifications}
        onChange={(setting) => dispatch({ type: "setNotifications", setting })}
      />
    </ScreenBody>
  );
}

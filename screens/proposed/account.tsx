import { countNeeds } from "@/lib/settings";
import * as words from "@/lib/words";
import { Account } from "../account";
import type { ProposedProps } from "../types";
import { ways } from "./notifications";

/** Account, with Travel needs. Notifications shows the setting for disruption alerts. */
export function ProposedAccount({ screen, state, dispatch }: ProposedProps<"account">) {
  const { notifications, needs } = state.settings;
  return (
    <Account
      screen={screen}
      state={state}
      dispatch={dispatch}
      notificationSetting={ways.find(({ id }) => id === notifications.disruptions.how)?.title}
      afterNotifications={[
        {
          key: "needs",
          icon: "stepFree",
          title: "Travel needs",
          detail: words.needsChosen(countNeeds(needs)),
          onClick: () => dispatch({ type: "open", screen: { name: "travelNeeds" } }),
        },
      ]}
    />
  );
}

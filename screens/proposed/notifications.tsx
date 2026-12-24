import { Group, TitledCard } from "@/components/ui/layout";
import { PillBar } from "@/components/ui/pill-bar";
import { ScreenBody } from "@/components/ui/section";
import { TickList } from "@/components/ui/tick-list";
import type { NotificationField, NotificationSettings, Panel, WayToTell } from "@/lib/settings";
import type { ProposedProps } from "../types";

export const ways: readonly { id: WayToTell; title: string }[] = [
  { id: "push", title: "Push" },
  { id: "inApp", title: "In app only" },
  { id: "off", title: "Off" },
];

type Options<Of extends Panel> = readonly { id: Exclude<keyof NotificationSettings[Of], "how">; title: string }[];

const about: { disruptions: Options<"disruptions">; general: Options<"general"> } = {
  disruptions: [
    { id: "all", title: "All disruptions" },
    { id: "saved", title: "Saved journeys" },
    { id: "recent", title: "Recent journeys" },
  ],
  general: [
    { id: "news", title: "News" },
    { id: "offers", title: "Offers" },
    { id: "updates", title: "Updates" },
  ],
};

const lockScreen = { id: "lockScreen", title: "Lock screen" } as const;
const badge = { id: "badge", title: "App badge" } as const;
const places = { push: [lockScreen, badge], inApp: [badge], off: [] } as const;

type PanelProps = Pick<ProposedProps<"notifications">, "state" | "dispatch"> & { panel: Panel; title: string; label: string };

function SettingsPanel({ state, dispatch, panel, title, label }: PanelProps) {
  const settings: Partial<Record<NotificationField, boolean>> & { how: WayToTell } = state.settings.notifications[panel];
  const { how } = settings;
  const ticked = settings as Record<NotificationField, boolean>;
  const tick = (field: NotificationField, on: boolean) => dispatch({ type: "tickNotification", panel, field, on });
  return (
    <TitledCard title={title}>
      <Group gap={0}>
        <PillBar label={title} options={ways} selected={how} onSelect={(way) => dispatch({ type: "setWayToTell", panel, how: way })} />
        <TickList<NotificationField> label={label} options={about[panel]} ticked={ticked} onTick={tick} disabled={how === "off"} />
        {how !== "off" && <TickList<NotificationField> row label="Where to show it" options={places[how]} ticked={ticked} onTick={tick} />}
      </Group>
    </TitledCard>
  );
}

/** How to be told about disruptions, and separately about everything else. */
export const ProposedNotifications = ({ state, dispatch }: ProposedProps<"notifications">) => (
  <ScreenBody>
    <SettingsPanel state={state} dispatch={dispatch} panel="disruptions" title="Disruption alerts" label="Which disruptions to alert me about" />
    <SettingsPanel state={state} dispatch={dispatch} panel="general" title="General notifications" label="What to tell me about" />
  </ScreenBody>
);

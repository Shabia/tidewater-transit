/** The settings in the proposed update's Account: how to be told about things, and travel needs. */

export const waysToTell = ["push", "inApp", "off"] as const;
export type WayToTell = (typeof waysToTell)[number];

export type NotificationSettings = {
  disruptions: { how: WayToTell; all: boolean; saved: boolean; recent: boolean; lockScreen: boolean; badge: boolean };
  general: { how: WayToTell; news: boolean; offers: boolean; updates: boolean; lockScreen: boolean; badge: boolean };
};

export const initialNotifications: NotificationSettings = {
  disruptions: { how: "push", all: false, saved: true, recent: true, lockScreen: true, badge: true },
  general: { how: "push", news: true, offers: false, updates: true, lockScreen: false, badge: true },
};

/** The first three change which journeys show, or their order. The rest are only saved. */
export const needIds = ["stepFree", "usualLine", "fewerChanges", "lessWalking", "staff", "toilets", "cardMachines", "cashMachines"] as const;
export type NeedId = (typeof needIds)[number];
export type TravelNeeds = Record<NeedId, boolean>;

export const noNeeds = Object.fromEntries(needIds.map((id) => [id, false])) as TravelNeeds;

export type Settings = { notifications: NotificationSettings; needs: TravelNeeds };
export const initialSettings: Settings = { notifications: initialNotifications, needs: noNeeds };

/** How many are ticked. */
export const countNeeds = (needs: TravelNeeds) => Object.values(needs).filter(Boolean).length;

export type Panel = keyof NotificationSettings;
/** Every tick box, in either panel. */
export type NotificationField = Exclude<keyof NotificationSettings["disruptions"] | keyof NotificationSettings["general"], "how">;

import { findSituation, phaseClocks, type Phase, type SituationId } from "@/data/disruptions";

export const phoneViews = ["app", "lockScreen", "homeScreen"] as const;
export type PhoneView = (typeof phoneViews)[number];
export const lockStyles = ["iphone", "android"] as const;
export type LockStyle = (typeof lockStyles)[number];

/** What the demo controls have been set to. */
export type Demo = { situation: SituationId; phase: Phase; view: PhoneView; lockStyle: LockStyle };

/** The only situation where something happens next. */
export const hasNextStep = ({ situation }: Demo) => situation === "one";
export const hasTwoTrips = ({ situation }: Demo) => findSituation(situation).trips.length > 1;

export const clockFor = ({ situation, phase }: Demo) => phaseClocks[phase] ?? findSituation(situation).clock;

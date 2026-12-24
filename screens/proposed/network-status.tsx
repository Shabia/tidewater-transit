import { findSituation } from "@/data/disruptions";
import { listRoutes } from "@/lib/disruptions";
import { NetworkStatusList } from "../network-status";
import type { ProposedProps } from "../types";

/** Lists every problem, even when alerts are off. */
export const ProposedNetworkStatus = ({ state: { demo } }: ProposedProps<"networkStatus">) => (
  <NetworkStatusList routes={listRoutes(findSituation(demo.situation), demo.phase)} />
);

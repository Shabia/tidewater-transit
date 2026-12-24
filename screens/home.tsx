import { Button } from "@/components/ui/button";
import { Group } from "@/components/ui/layout";
import { LinkList } from "@/components/ui/link-list";
import { ScreenBody } from "@/components/ui/section";
import { Tabs } from "@/components/ui/tabs";
import { TripCard } from "@/components/ui/tap-card";
import { Text } from "@/components/ui/text";
import type { HomeTabId } from "@/lib/app-state";
import { findJourneys } from "@/lib/find-journeys";
import { formatTime, NOW } from "@/lib/time";
import { NoSavedTrips } from "./no-saved-trips";
import type { ScreenProps } from "./types";

const tabs: { id: HomeTabId; title: string }[] = [
  { id: "saved", title: "Saved trips" },
  { id: "recent", title: "Recent trips" },
  { id: "info", title: "Travel info" },
];

const nextDepartures = (from: string, to: string) =>
  findJourneys(from, to, NOW)
    .slice(0, 3)
    .map((journey) => formatTime(journey.departs));

type HomeProps = Pick<ScreenProps<"home">, "state" | "dispatch">;

const openTrip = (dispatch: HomeProps["dispatch"], from: string, to: string) =>
  dispatch({ type: "open", screen: { name: "results", from, to, day: "Today", time: NOW } });

function SavedTrips({ state, dispatch }: HomeProps) {
  if (state.savedTrips.length === 0) return <NoSavedTrips />;
  return (
    <Group gap={1.5}>
      {state.savedTrips.map(({ id, name, from, to }) => (
        <TripCard
          key={id}
          name={name}
          from={from}
          to={to}
          departures={nextDepartures(from, to)}
          onClick={() => openTrip(dispatch, from, to)}
        />
      ))}
      <Button kind="link" forward onClick={() => dispatch({ type: "open", screen: { name: "savedTrips" } })}>
        Edit saved trips
      </Button>
    </Group>
  );
}

function RecentTrips({ state, dispatch }: HomeProps) {
  if (state.recentTrips.length === 0) return <Text secondary>Trips you look at will show here.</Text>;
  return (
    <LinkList
      items={state.recentTrips.map(({ from, to }) => ({
        key: `${from}/${to}`,
        icon: "history",
        title: `${from} to ${to}`,
        onClick: () => openTrip(dispatch, from, to),
      }))}
    />
  );
}

function TravelInfo({ state, dispatch }: HomeProps) {
  const { from, to } = state.planForm;
  return (
    <LinkList
      items={[
        {
          key: "status",
          icon: "info",
          title: "Network status",
          detail: "All lines and routes",
          onClick: () => dispatch({ type: "open", screen: { name: "networkStatus" } }),
        },
        {
          key: "buy",
          icon: "tickets",
          title: "Tickets and prices",
          detail: "Buy a ticket",
          onClick: () => dispatch({ type: "open", screen: { name: "buy", from, to, type: "Single", journey: null } }),
        },
      ]}
    />
  );
}

const panels = { saved: SavedTrips, recent: RecentTrips, info: TravelInfo };

export function Home({ state, dispatch }: ScreenProps<"home">) {
  const Panel = panels[state.homeTab];
  return (
    <ScreenBody>
      <Button forward onClick={() => dispatch({ type: "selectTab", tab: "plan", fresh: true })}>
        Plan a journey
      </Button>
      <Tabs label="Your trips" tabs={tabs} selected={state.homeTab} onSelect={(tab) => dispatch({ type: "selectHomeTab", tab })}>
        <Panel state={state} dispatch={dispatch} />
      </Tabs>
    </ScreenBody>
  );
}

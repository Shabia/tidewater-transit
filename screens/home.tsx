import { Button } from "@/components/ui/button";
import { Columns, Group } from "@/components/ui/layout";
import { LinkList } from "@/components/ui/link-list";
import { ScreenBody, Section } from "@/components/ui/section";
import { Tabs } from "@/components/ui/tabs";
import { TripCard } from "@/components/ui/tap-card";
import { Text } from "@/components/ui/text";
import type { HomeTabId } from "@/lib/app-state";
import { findJourneys } from "@/lib/find-journeys";
import { formatTime, NOW } from "@/lib/time";
import { NoSavedTrips } from "./no-saved-trips";
import type { ScreenProps } from "./types";

export const homeTabs: { id: HomeTabId; title: string }[] = [
  { id: "saved", title: "Saved trips" },
  { id: "recent", title: "Recent trips" },
];

/** The next three times, from the app's clock. */
export const nextDepartures = (from: string, to: string, clock = NOW) =>
  findJourneys(from, to, clock)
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

const panels = { saved: SavedTrips, recent: RecentTrips };

export function Home({ state, dispatch }: ScreenProps<"home">) {
  const Panel = panels[state.homeTab];
  const { from, to } = state.planForm;
  return (
    <ScreenBody>
      <Columns>
        <Button onClick={() => dispatch({ type: "selectTab", tab: "plan", fresh: true })}>Plan a journey</Button>
        <Button
          kind="secondary"
          onClick={() => dispatch({ type: "open", screen: { name: "buy", from, to, type: "Single", journey: null } })}
        >
          Buy a ticket
        </Button>
      </Columns>
      <Tabs label="Your trips" tabs={homeTabs} selected={state.homeTab} onSelect={(tab) => dispatch({ type: "selectHomeTab", tab })}>
        <Panel state={state} dispatch={dispatch} />
      </Tabs>
      <Section title="Travel info">
        <LinkList
          items={[
            {
              key: "status",
              icon: "info",
              title: "Network status",
              detail: "All lines and routes",
              onClick: () => dispatch({ type: "open", screen: { name: "networkStatus" } }),
            },
          ]}
        />
      </Section>
    </ScreenBody>
  );
}

import { Button } from "@/components/ui/button";
import { LinkList } from "@/components/ui/link-list";
import { ScreenBody, Section } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { TripCard } from "@/components/ui/trip-card";
import { findJourneys } from "@/lib/find-journeys";
import { formatTime, NOW } from "@/lib/time";
import type { ScreenProps } from "./types";

const nextDepartures = (from: string, to: string) =>
  findJourneys(from, to, NOW)
    .slice(0, 3)
    .map((journey) => formatTime(journey.departs));

export function Home({ state, dispatch }: ScreenProps) {
  const { savedTrips, recentTrips } = state;
  const openTrip = (from: string, to: string) =>
    dispatch({ type: "open", screen: { name: "results", from, to, day: "Today", time: NOW } });

  return (
    <ScreenBody>
      <Section
        title="Saved trips"
        action={
          savedTrips.length > 0 && (
            <Button
              kind="text"
              label="Edit saved trips"
              onClick={() => dispatch({ type: "open", screen: { name: "savedTrips" } })}
            >
              Edit
            </Button>
          )
        }
      >
        {savedTrips.map((trip) => (
          <TripCard
            key={trip.id}
            name={trip.name}
            from={trip.from}
            to={trip.to}
            departures={nextDepartures(trip.from, trip.to)}
            onClick={() => openTrip(trip.from, trip.to)}
          />
        ))}
        {savedTrips.length === 0 && (
          <Text secondary>No saved trips yet. Plan a journey, then tap the star to save it.</Text>
        )}
      </Section>

      <Button onClick={() => dispatch({ type: "selectTab", tab: "plan" })}>Plan a journey</Button>

      {recentTrips.length > 0 && (
        <Section title="Recently planned">
          <LinkList
            items={recentTrips.map(({ from, to }) => ({
              key: `${from}/${to}`,
              icon: "history",
              title: `${from} to ${to}`,
              onClick: () => openTrip(from, to),
            }))}
          />
        </Section>
      )}

      <Section title="Travel information">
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

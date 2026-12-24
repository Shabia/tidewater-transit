import { Button } from "@/components/ui/button";
import { Columns, Group } from "@/components/ui/layout";
import { LinkList, type LinkListItem } from "@/components/ui/link-list";
import { MessagePanel } from "@/components/ui/message-panel";
import { ScreenBody, Section } from "@/components/ui/section";
import { StatusCard } from "@/components/ui/status-card";
import { Tabs } from "@/components/ui/tabs";
import { TripCard } from "@/components/ui/tap-card";
import { Text } from "@/components/ui/text";
import { findSituation } from "@/data/disruptions";
import { isSameTrip, type Trip } from "@/lib/app-state";
import { listRoutes, summariseRoutes } from "@/lib/disruptions";
import { homeAlerts, journeysToday, myTrips, type SwitchedTrip, type TripNow } from "@/lib/my-trips";
import { clockFor } from "@/lib/demo";
import { formatTime } from "@/lib/time";
import * as words from "@/lib/words";
import { homeTabs, nextDepartures } from "../home";
import { NoSavedTrips } from "../no-saved-trips";
import type { ProposedProps } from "../types";

type HomeProps = Pick<ProposedProps<"home">, "state" | "dispatch">;
type TripProps = Pick<HomeProps, "dispatch"> & { trip: TripNow };

function OtherWays({ trip, dispatch }: TripProps) {
  if (!trip.hasOtherWays) return <Text bold>{words.NO_OTHER_WAY}</Text>;
  return (
    <Button kind="attention" compact label={`See other ways for ${trip.name}`} onClick={() => dispatch({ type: "openTrip", tripId: trip.id })}>
      See other ways
    </Button>
  );
}

export function SwitchBack({ trip, dispatch }: TripProps) {
  return (
    <Button kind="secondary" compact label={words.switchBackTo(trip)} onClick={() => dispatch({ type: "switchBack", tripId: trip.id })}>
      Switch back
    </Button>
  );
}

/** What they're doing instead today, in place of the alert about that trip. */
function YourJourney({ trip, dispatch }: Pick<TripProps, "dispatch"> & { trip: SwitchedTrip }) {
  return (
    <MessagePanel tone="good" icon="check" label={`Your journey, ${trip.name}`} title={words.yourJourney(trip.switched)}>
      <Text>{words.arrive(trip.switched)}</Text>
      <Button kind="secondary" compact label={`See journey for ${trip.name}`} onClick={() => dispatch({ type: "openTrip", tripId: trip.id })}>
        See journey
      </Button>
    </MessagePanel>
  );
}

/** What's wrong with their trips, or nothing if they're all fine. */
function Alerts({ state, dispatch }: HomeProps) {
  const late = homeAlerts(state);
  if (late.length === 0) return null;
  if (late.length > 1) return <MessagePanel tone="alert" icon="alert" label="Disruption" title={words.tripsDisrupted(late.length)} />;
  const [trip] = late;
  return (
    <MessagePanel tone="alert" icon="alert" label="Disruption" title={words.lateTitle(trip)}>
      <Text>{words.reason(trip)}</Text>
      <OtherWays trip={trip} dispatch={dispatch} />
    </MessagePanel>
  );
}

/** One of their trips that's affected. With alerts off, it only shows when the trains will really leave. */
function AffectedTrip({ trip, detail, dispatch }: TripProps & { detail: string }) {
  const open = () => dispatch({ type: "openTrip", tripId: trip.id });
  const { name, from, to, places, update, switched } = trip;
  if (switched) {
    return (
      <StatusCard name={name} detail={detail} status={words.serviceAt(switched)} onOpen={open}>
        <Text>{words.arrive(switched)}</Text>
        <SwitchBack trip={trip} dispatch={dispatch} />
      </StatusCard>
    );
  }
  if (!places.home) {
    return <TripCard name={name} from={from} to={to} detail={detail} departures={update.nextDepartures.map(formatTime)} onClick={open} />;
  }
  return (
    <StatusCard name={name} detail={detail} status={words.cardLate(trip)} late onOpen={open}>
      <Text>{words.reason(trip)}</Text>
      <OtherWays trip={trip} dispatch={dispatch} />
    </StatusCard>
  );
}

function SavedTrips({ state, dispatch }: HomeProps) {
  if (state.savedTrips.length === 0) return <NoSavedTrips />;
  const affected = myTrips(state);
  const clock = clockFor(state.demo);
  return (
    <Group gap={1.5}>
      {state.savedTrips.map(({ id, name, from, to }) => {
        const trip = affected.find((each) => isSameTrip(each, { from, to }));
        if (trip) return <AffectedTrip key={id} trip={trip} detail={`${from} to ${to}`} dispatch={dispatch} />;
        const open = () => dispatch({ type: "open", screen: { name: "results", from, to, day: "Today", time: clock } });
        return <TripCard key={id} name={name} from={from} to={to} departures={nextDepartures(from, to, clock)} onClick={open} />;
      })}
      <Button kind="link" forward onClick={() => dispatch({ type: "open", screen: { name: "savedTrips" } })}>
        Edit saved trips
      </Button>
    </Group>
  );
}

function RecentTrips({ state, dispatch }: HomeProps) {
  if (state.recentTrips.length === 0) return <Text secondary>Trips you look at will show here.</Text>;
  const time = clockFor(state.demo);
  const affected = myTrips(state).filter(({ recent }) => recent);
  const others = state.recentTrips.filter((recent) => !affected.some((trip) => isSameTrip(trip, recent)));
  const link = ({ from, to }: Trip): LinkListItem => ({
    key: `${from}/${to}`,
    icon: "history",
    title: `${from} to ${to}`,
    onClick: () => dispatch({ type: "open", screen: { name: "results", from, to, day: "Today", time } }),
  });
  return (
    <Group gap={1.5}>
      {affected.map((trip) => (
        <AffectedTrip key={trip.id} trip={trip} detail={trip.saved ? `${trip.from} to ${trip.to}` : trip.train.line} dispatch={dispatch} />
      ))}
      {others.length > 0 && <LinkList items={others.map(link)} />}
    </Group>
  );
}

const panels = { saved: SavedTrips, recent: RecentTrips };

/** The line under Network status. Plain when nothing's wrong, and when alerts are off. */
function networkStatusRow({ state, dispatch }: HomeProps): LinkListItem {
  const { demo } = state;
  const mine = myTrips(state);
  const row: LinkListItem = {
    key: "status",
    icon: "info",
    title: "Network status",
    detail: "All lines and routes",
    onClick: () => dispatch({ type: "open", screen: { name: "networkStatus" } }),
  };
  const { text, level } = summariseRoutes(listRoutes(findSituation(demo.situation), demo.phase), mine);
  const isQuiet = level === "none" || state.settings.notifications.disruptions.how === "off" || (level === "yours" && !mine.some(({ places }) => places.home));
  if (isQuiet) return row;
  const notice = level === "yours" ? ({ tone: "alert", label: "Includes a route you use" } as const) : ({ tone: "caution", label: "Other routes affected" } as const);
  return { ...row, icon: "alert", detail: text, notice };
}

export function ProposedHome({ state, dispatch }: ProposedProps<"home">) {
  const Panel = panels[state.homeTab];
  const { from, to } = state.planForm;
  const late = homeAlerts(state);
  const tabs = homeTabs.map((tab) => {
    const count = late.filter((trip) => trip[tab.id]).length;
    return count > 0 ? { ...tab, alerts: { count, label: `${count} disrupted` } } : tab;
  });
  return (
    <ScreenBody>
      {journeysToday(state).map((trip) => (
        <YourJourney key={trip.id} trip={trip} dispatch={dispatch} />
      ))}
      <Alerts state={state} dispatch={dispatch} />
      <Columns>
        <Button onClick={() => dispatch({ type: "selectTab", tab: "plan", fresh: true })}>Plan a journey</Button>
        <Button
          kind="secondary"
          onClick={() => dispatch({ type: "open", screen: { name: "buy", from, to, type: "Single", journey: null } })}
        >
          Buy a ticket
        </Button>
      </Columns>
      <Tabs label="Your trips" tabs={tabs} selected={state.homeTab} onSelect={(tab) => dispatch({ type: "selectHomeTab", tab })}>
        <Panel state={state} dispatch={dispatch} />
      </Tabs>
      <Section title="Travel info">
        <LinkList items={[networkStatusRow({ state, dispatch })]} />
      </Section>
    </ScreenBody>
  );
}

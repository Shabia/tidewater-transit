"use client";

import { useState } from "react";
import { JourneyParts } from "@/components/custom/journey-parts";
import { SampleCode } from "@/components/custom/sample-code";
import { AppIcon } from "@/components/shell/app-icon";
import { LockScreen } from "@/components/shell/lock-screen";
import { PhoneHome } from "@/components/shell/phone-home";
import { Button } from "@/components/ui/button";
import { ChoiceList } from "@/components/ui/choice-list";
import { LineChips, ShortcutChips } from "@/components/ui/chips";
import { SelectField, TimeField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { JourneyChoice } from "@/components/ui/journey-choice";
import { JourneyTimesCard } from "@/components/ui/journey-times";
import { Beside, Card, Columns, Group, TitledCard } from "@/components/ui/layout";
import { LinkList } from "@/components/ui/link-list";
import { MessagePanel } from "@/components/ui/message-panel";
import { NoticeBar } from "@/components/ui/notice-bar";
import { Pill } from "@/components/ui/pill";
import { PillBar } from "@/components/ui/pill-bar";
import { RowList } from "@/components/ui/row-list";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ActionBar, Section } from "@/components/ui/section";
import { StatusCard } from "@/components/ui/status-card";
import { StepFree } from "@/components/ui/step-free";
import { TabBar } from "@/components/ui/tab-bar";
import { Tabs } from "@/components/ui/tabs";
import { JourneyCard, TicketCard, TripCard } from "@/components/ui/tap-card";
import { Highlight, Text, TextWithIcon } from "@/components/ui/text";
import { TickList } from "@/components/ui/tick-list";
import { Toggle } from "@/components/ui/toggle";
import { stops } from "@/data/network";
import { findJourneys } from "@/lib/find-journeys";
import { initialProposed, proposedReducer } from "@/lib/proposed-state";
import { NOW } from "@/lib/time";
import { checkContrast } from "@/theme/contrast";
import { tokens } from "@/theme/tokens";
import styles from "./ui-kit.module.css";

const { color, disruption } = tokens;

const colours: readonly { name: string; key: keyof typeof color; use: string }[] = [
  { name: "Main", key: "primary", use: "Buttons, links and the selected tab" },
  { name: "Main, darker", key: "primaryDark", use: "A button being pointed at" },
  { name: "Text", key: "text", use: "Main text and confirmations" },
  { name: "Supporting text", key: "textSecondary", use: "Details and icons" },
  { name: "Unavailable", key: "unavailable", use: "Words on something that can’t be used now" },
  { name: "Error", key: "error", use: "Errors and problems" },
  { name: "Card", key: "surface", use: "Cards, fields and headers" },
  { name: "Screen", key: "background", use: "Behind everything" },
  { name: "Tint", key: "tint", use: "Small icons and labels" },
  { name: "Divider", key: "hairline", use: "Lines between things" },
  { name: "Field edge", key: "controlBorder", use: "Fields and radio buttons" },
  { name: "Button edge", key: "accentBorder", use: "Outlined buttons and shortcuts" },
];

const disruptionColours: readonly { name: string; key: keyof typeof disruption; use: string }[] = [
  { name: "Alert", key: "alertPanel", use: "Behind an alert" },
  { name: "Alert edge", key: "alertEdge", use: "Around an alert" },
  { name: "Alert tint", key: "alertTint", use: "Network status, when a route they use is affected" },
  { name: "Action", key: "action", use: "See other ways and Switch" },
  { name: "Action, lighter", key: "actionPointed", use: "An orange button being pointed at" },
  { name: "Action edge", key: "actionEdge", use: "Around an orange button" },
  { name: "Good", key: "good", use: "Ticket valid" },
  { name: "Good text", key: "goodText", use: "Words on Good" },
  { name: "Caution", key: "caution", use: "New ticket, and other routes affected" },
  { name: "Caution text", key: "cautionText", use: "Words and icons on Caution" },
];

const swatch = (name: string, value: string, use: string) => (
  <li key={name}>
    <span className={styles.swatch} style={{ background: value }} />
    <Text strong>{name}</Text>
    <Text secondary size="small">
      {value}
    </Text>
    <Text secondary size="small">
      {use}
    </Text>
  </li>
);

const exampleJourneys = [
  {
    id: "bus",
    name: "Replacement bus, usual route, leaves 07:50, journey time 35 min, arrives 08:25, 20 min late, ticket valid, step free not confirmed",
    mode: "bus",
    service: "Replacement bus",
    label: <Pill tone="plain">Usual route</Pill>,
    stepFree: false,
    leaves: "07:50",
    length: "35 min",
    arrives: "08:25",
    late: "20 min late",
    ticket: { valid: true, words: "Ticket valid" },
  },
  {
    id: "bus7",
    name: "Bus 7, arrives first, leaves 07:45, journey time 30 min, arrives 08:15, 10 min late, new ticket £2.80, step free",
    mode: "bus",
    service: "Bus 7",
    label: <Pill tone="plain">Arrives first</Pill>,
    stepFree: true,
    leaves: "07:45",
    length: "30 min",
    arrives: "08:15",
    late: "10 min late",
    ticket: { valid: false, words: "New ticket £2.80" },
  },
] as const;

/** Two trips are disrupted, so the alerts are grouped. */
const twoAlerts = proposedReducer(initialProposed, { type: "setSituation", situation: "two" });
const twoOnAndroid = proposedReducer(twoAlerts, { type: "setLockStyle", style: "android" });

const nothing = () => {};

/** Every part of the kit in one place. Not linked from the prototype. */
export default function UiKit() {
  const [tab, setTab] = useState<"saved" | "recent">("saved");
  const [appTab, setAppTab] = useState<"home" | "plan" | "tickets" | "account">("home");
  const [ticket, setTicket] = useState<"single" | "day">("single");
  const [version, setVersion] = useState<"current" | "proposed">("proposed");
  const [stop, setStop] = useState("Northquay");
  const [time, setTime] = useState("07:40");
  const [way, setWay] = useState<"push" | "inApp" | "off">("push");
  const [ticked, setTicked] = useState({ saved: true, recent: false, stepFree: true });
  const tick = (id: keyof typeof ticked, on: boolean) => setTicked({ ...ticked, [id]: on });
  const [journey, setJourney] = useState<string | null>("bus");

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Tidewater UI kit</h1>

      <Section title="Colour">
        <ul className={styles.swatches}>
          {colours.map(({ name, key, use }) => swatch(name, color[key], use))}
        </ul>
      </Section>

      <Section title="Colour for disruptions">
        <ul className={styles.swatches}>{disruptionColours.map(({ name, key, use }) => swatch(name, disruption[key], use))}</ul>
      </Section>

      <div className={styles.part}>
        <Section title="Contrast">
          <ContrastTable />
        </Section>
      </div>

      <div className={styles.columns}>
        <Section title="Headers">
          <div className={styles.sample}>
            <ScreenHeader greeting="Good morning," title="Sam" example />
          </div>
          <div className={styles.sample}>
            <ScreenHeader title="Journey details" example onBack={nothing} />
          </div>
        </Section>

        <Section title="Type">
          <Text size="large">07:47 to 08:11</Text>
          <Text strong>Northquay to Harbour Central</Text>
          <Text>Call or message the support team about your journey.</Text>
          <Text secondary>Activate it just before you travel.</Text>
          <Text secondary size="small">
            Today, leaving after 07:40
          </Text>
        </Section>

        <Section title="Buttons">
          <Button forward onClick={nothing}>
            Plan a journey
          </Button>
          <Button kind="secondary" icon="save" onClick={nothing}>
            Save this trip
          </Button>
          <Button kind="secondary" small unavailable onClick={nothing}>
            End time changes
          </Button>
          <Beside
            end={
              <>
                <IconButton icon="saved" tone="primary" label="Remove saved trip" onClick={nothing} />
                <IconButton icon="delete" label="Delete" onClick={nothing} />
              </>
            }
          >
            <Group>
              <Button kind="link" forward onClick={nothing}>
                Edit saved trips
              </Button>
            </Group>
          </Beside>
        </Section>

        <Section title="Switch between versions">
          <div>
            <Toggle
              label="Example version"
              options={[
                { id: "proposed", title: "Proposed update" },
                { id: "current", title: "Current version" },
              ]}
              selected={version}
              onSelect={setVersion}
            />
          </div>
        </Section>

        <Section title="Tabs">
          <Tabs
            label="Example tabs"
            tabs={[
              { id: "saved", title: "Saved trips" },
              { id: "recent", title: "Recent trips" },
            ]}
            selected={tab}
            onSelect={setTab}
          >
            <Text secondary>Use the left and right arrow keys to move between tabs.</Text>
          </Tabs>
          <div className={styles.sample}>
            <TabBar
              label="Example app tabs"
              tabs={[
                { id: "home", title: "Home", icon: "home" },
                { id: "plan", title: "Plan", icon: "plan" },
                { id: "tickets", title: "Tickets", icon: "tickets" },
                { id: "account", title: "Account", icon: "account" },
              ]}
              selected={appTab}
              onSelect={setAppTab}
            />
          </div>
        </Section>

        <Section title="Cards that open something">
          <TripCard name="Home to work" from="Northquay" to="Harbour Central" departures={["07:47", "08:02", "08:17"]} onClick={nothing} />
          <JourneyCard
            leaves="07:53"
            arrives="07:59"
            length="6 min"
            lines={[{ name: "Valley Line", mode: "rail" }]}
            changes="Direct"
            onClick={nothing}
          />
          <TicketCard type="Monthly pass" route="Coast Line" status="Renews in 12 days" onClick={nothing} />
        </Section>

        <Section title="Ticket">
          <Card ribbon>
            <SampleCode seed={1} />
          </Card>
        </Section>

        <Section title="Fields">
          <SelectField label="From" options={stops} value={stop} onChange={setStop} />
          <SelectField label="To" options={stops} value={stop} onChange={setStop} error="Choose two different stops." />
          <Columns>
            <TimeField label="Leave after" value={time} onChange={setTime} />
          </Columns>
        </Section>

        <div>
          <ChoiceList
            label="Choices"
            choices={[
              { value: "single", title: "Single", detail: "Valid for one journey on Valley Line", end: "£2.60" },
              { value: "day", title: "Day ticket", detail: "Valid all day on Valley Line", end: "£7.20" },
            ]}
            value={ticket}
            onChange={setTicket}
          />
        </div>

        <Section title="Settings">
          <TitledCard title="Example alerts" detail="Off keeps the ticks, but they can’t be changed">
            <PillBar
              label="Example alerts"
              options={[
                { id: "push", title: "Push" },
                { id: "inApp", title: "In app only" },
                { id: "off", title: "Off" },
              ]}
              selected={way}
              onSelect={setWay}
            />
            <TickList<keyof typeof ticked>
              label="Example tick boxes"
              options={[
                { id: "saved", title: "Saved journeys" },
                { id: "stepFree", title: "Only show step free journeys", icon: "stepFree" },
              ]}
              ticked={ticked}
              onTick={tick}
              disabled={way === "off"}
            />
            <TickList<keyof typeof ticked> row label="Example tick boxes in a row" options={[{ id: "recent", title: "Recent journeys" }]} ticked={ticked} onTick={tick} />
          </TitledCard>
        </Section>

        <Section title="Lists">
          <LinkList
            items={[
              { key: "me", icon: "account", title: "Personal details", detail: "Sam Taylor", onClick: nothing },
              { key: "card", icon: "card", title: "Payment card", detail: "Card ending 4242", onClick: nothing },
            ]}
          />
          <RowList
            rows={[
              { key: "good", icon: "rail", title: "Valley Line", detail: "Good service" },
              { key: "problem", icon: "bus", title: "A line with a problem", detail: "What the problem is", problem: true },
            ]}
          />
        </Section>

        <Section title="Labels and shortcuts">
          <LineChips
            lines={[
              { name: "Valley Line", mode: "rail" },
              { name: "Bus 12", mode: "bus" },
            ]}
          />
          <ShortcutChips
            items={[
              { key: 1, label: "Home to work", onClick: nothing },
              { key: 2, label: "Gym", onClick: nothing },
            ]}
          />
        </Section>

        <Section title="Parts of a journey">
          <Card>
            <JourneyParts legs={findJourneys("Riverside", "Millbrook", NOW)[0].legs} />
          </Card>
        </Section>

        <Section title="Alerts">
          <MessagePanel tone="alert" icon="alert" title="Home to work: 40 min late" label="Example alert" onClose={nothing} closeLabel="Close example alert">
            <Text>Signal failure, ends around 08:30</Text>
            <Button kind="attention" compact label="See other ways, example" onClick={nothing}>
              See other ways
            </Button>
          </MessagePanel>
          <Tabs
            label="Example tabs with a number"
            tabs={[
              { id: "saved", title: "Saved trips", alerts: { count: 1, label: "1 disrupted" } },
              { id: "recent", title: "Recent trips" },
            ]}
            selected={tab}
            onSelect={setTab}
          >
            <StatusCard name="Example trip" detail="Northquay to Harbour Central" status="07:47, 40 min late" late onOpen={nothing}>
              <Text>Signal failure, ends around 08:30</Text>
              <Button kind="attention" compact label="See other ways for Example trip" onClick={nothing}>
                See other ways
              </Button>
            </StatusCard>
          </Tabs>
          <LinkList
            items={[
              { key: "yours", icon: "alert", title: "Network status", detail: "3 of 14 routes affected, 1 yours", onClick: nothing, notice: { tone: "alert", label: "Includes a route you use" } },
              { key: "others", icon: "alert", title: "Network status", detail: "2 of 14 routes affected", onClick: nothing, notice: { tone: "caution", label: "Other routes affected" } },
            ]}
          />
        </Section>

        <Section title="Updates">
          <MessagePanel tone="alert" icon="alert" title="Home to work: 70 min late" label="Example of a new end time">
            <Text>Signal failure</Text>
            <Text>
              <Highlight>Now ends around 09:00</Highlight>
            </Text>
            <Text>It was 08:30. Updated 07:44</Text>
          </MessagePanel>
          <MessagePanel tone="plain" icon="good" title="Your 07:47 train is running again" label="Example of good news">
            <Text>Arrive 08:13 - 12 min sooner</Text>
          </MessagePanel>
          <TripCard
            name="Home to work"
            from="Northquay"
            to="Harbour Central"
            label={<Pill tone="good">Running again</Pill>}
            departures={["07:55", "08:02", "08:17"]}
            onClick={nothing}
          />
          <TextWithIcon icon="good">07:47 train is running, arrive 08:13</TextWithIcon>
        </Section>

        <Section title="Messages">
          <MessagePanel tone="good" icon="check" title="Your journey: 07:50 bus" label="Example journey">
            <Text>Arrive 08:25 - 20 min late</Text>
            <Button kind="secondary" compact label="See journey, example" onClick={nothing}>
              See journey
            </Button>
          </MessagePanel>
          <StatusCard name="Another example" detail="Northquay to Harbour Central" status="07:50 replacement bus" onOpen={nothing}>
            <Text>Arrive 08:25 - 20 min late</Text>
            <Button kind="secondary" compact label="Switch back, example" onClick={nothing}>
              Switch back
            </Button>
          </StatusCard>
          <Card>
            <JourneyParts
              legs={[{ from: "Northquay", to: "Harbour Central", line: "Replacement bus", mode: "bus", departs: 470, arrives: 505, stepFree: false }]}
            />
          </Card>
        </Section>

        <Section title="Journeys to choose from">
          <JourneyTimesCard
            mode="rail"
            service="Your 07:47 train"
            stepFree
            leaves="08:27"
            length="18 min"
            arrives="08:45"
            late="40 min late"
            ticket={{ valid: true, words: "Ticket valid" }}
          />
          <JourneyChoice label="Example journeys" journeys={exampleJourneys} picked={journey} onPick={setJourney} />
          <div className={styles.sample}>
            <ActionBar>
              <Button kind="attention" onClick={nothing}>
                Switch to the 07:50 bus
              </Button>
            </ActionBar>
          </div>
          <Beside
            end={
              <>
                <StepFree confirmed />
                <StepFree confirmed={false} />
              </>
            }
          >
            <Button kind="inline" onClick={nothing}>
              Show all 3
            </Button>
          </Beside>
        </Section>

        <Section title="Lock screen, iPhone">
          <div className={styles.sample}>
            <LockScreen example state={twoAlerts} onOpen={nothing} />
          </div>
        </Section>

        <Section title="Lock screen, Android">
          <div className={styles.sample}>
            <LockScreen example state={twoOnAndroid} onOpen={nothing} />
          </div>
        </Section>

        <Section title="Phone home screen">
          <div className={styles.sample}>
            <PhoneHome example state={initialProposed} onOpen={nothing} />
          </div>
        </Section>

        <Section title="App icon">
          <AppIcon className={styles.appIcon} />
        </Section>

        <Section title="Confirmation">
          <NoticeBar text="Saved trip removed" onUndo={nothing} onClose={nothing} />
        </Section>
      </div>
    </main>
  );
}

/** The lowest contrast for each use, next to what WCAG 2.2 AA asks for. */
function ContrastTable() {
  const checks = checkContrast();
  const uses = [...new Set(checks.map(({ what }) => what))];
  return (
    <table className={styles.contrast}>
      <thead>
        <tr>
          <th scope="col">Used for</th>
          <th scope="col">Lowest</th>
          <th scope="col">Needs</th>
        </tr>
      </thead>
      <tbody>
        {uses.map((use) => {
          const same = checks.filter(({ what }) => what === use);
          // Rounded down, so a near miss never looks like a pass.
          const lowest = Math.floor(Math.min(...same.map(({ ratio }) => ratio)) * 10) / 10;
          return (
            <tr key={use}>
              <th scope="row">{use}</th>
              <td>{lowest} to 1</td>
              <td>{same[0].needs} to 1</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

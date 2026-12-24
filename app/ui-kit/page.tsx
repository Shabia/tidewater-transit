"use client";

import { useState } from "react";
import { JourneyParts } from "@/components/custom/journey-parts";
import { SampleCode } from "@/components/custom/sample-code";
import { Button } from "@/components/ui/button";
import { ChoiceList } from "@/components/ui/choice-list";
import { LineChips, ShortcutChips } from "@/components/ui/chips";
import { SelectField, TimeField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { Beside, Card, Columns, Group } from "@/components/ui/layout";
import { LinkList } from "@/components/ui/link-list";
import { NoticeBar } from "@/components/ui/notice-bar";
import { RowList } from "@/components/ui/row-list";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Section } from "@/components/ui/section";
import { TabBar } from "@/components/ui/tab-bar";
import { Tabs } from "@/components/ui/tabs";
import { JourneyCard, TicketCard, TripCard } from "@/components/ui/tap-card";
import { Text } from "@/components/ui/text";
import { stops } from "@/data/network";
import { findJourneys } from "@/lib/find-journeys";
import { NOW } from "@/lib/time";
import { tokens } from "@/theme/tokens";
import styles from "./ui-kit.module.css";

const { color } = tokens;

const colours = [
  { name: "Violet", value: color.primary, use: "Buttons, links and the selected tab" },
  { name: "Dark violet", value: color.primaryDark, use: "A button being pointed at" },
  { name: "Navy", value: color.text, use: "Main text and confirmations" },
  { name: "Slate", value: color.textSecondary, use: "Supporting text" },
  { name: "Red", value: color.error, use: "Errors and problems" },
  { name: "White", value: color.surface, use: "Cards, fields and headers" },
  { name: "Mist", value: color.background, use: "Behind everything" },
  { name: "Lilac tint", value: color.tint, use: "Small icons and labels" },
  { name: "Hairline", value: color.hairline, use: "Lines between things" },
  { name: "Field edge", value: color.controlBorder, use: "Fields and radio buttons" },
  { name: "Violet edge", value: color.accentBorder, use: "Outlined buttons and the focus ring" },
];

const nothing = () => {};

/** Every part of the kit in one place. Not linked from the prototype. */
export default function UiKit() {
  const [tab, setTab] = useState<"saved" | "recent" | "info">("saved");
  const [appTab, setAppTab] = useState<"home" | "plan" | "tickets" | "account">("home");
  const [ticket, setTicket] = useState<"single" | "day">("single");
  const [stop, setStop] = useState("Northquay");
  const [time, setTime] = useState("07:40");

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Tidewater UI kit</h1>

      <Section title="Colour">
        <ul className={styles.swatches}>
          {colours.map(({ name, value, use }) => (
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
          ))}
        </ul>
        <div className={styles.ribbon}>
          {color.ribbon.map((value) => (
            <span key={value} style={{ background: value }} />
          ))}
        </div>
        <Text secondary size="small">
          The ribbon colours. Used behind the greeting on Home and on a ticket, and nowhere else.
        </Text>
      </Section>

      <div className={styles.columns}>
        <Section title="Headers">
          <div className={styles.sample}>
            <ScreenHeader title="Good morning, Sam" titleRef={null} hero />
          </div>
          <div className={styles.sample}>
            <ScreenHeader title="Journey details" titleRef={null} onBack={nothing} />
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

        <Section title="Tabs">
          <Tabs
            label="Example tabs"
            tabs={[
              { id: "saved", title: "Saved trips" },
              { id: "recent", title: "Recent trips" },
              { id: "info", title: "Travel info" },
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

        <Section title="Confirmation">
          <NoticeBar text="Saved trip removed" onUndo={nothing} onClose={nothing} />
        </Section>
      </div>
    </main>
  );
}

# Tidewater Transit

A clickable web prototype of the Tidewater Transit app, with two versions at one address. Everything in it is sample data.

- **Current version** is the app as it is today.
- **Proposed update** adds help with disruptions. It tells people when their own trips are late, shows other ways to get there, and lets them switch for the day and switch back. Everyone chooses how they're told, and what they need from a journey, in Account.

**Status:** the current version was approved on 2026-12-24 and is tagged `current-app-v3`. The proposed update was built on the `disruption-feature` branch, and both versions are live. See [the brief](docs/brief.md), [its update](docs/brief-update-2.md), [its plan](docs/stage-1-plan.md), [the plan for the proposed update](docs/proposed-update-plan.md) and [the AI log](docs/ai-log.md).

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm test`, `npm run lint` and `npm run build` run the checks.

The clock is fixed at 07:40 on a weekday. In the proposed update, the demo controls can change it.

## Switch between the versions

Use the pill in the left corner, beside the phone. On a real phone it's a slim bar above the app. The prototype opens on the proposed update.

- Switching opens the same screen in the other version. If that version doesn't have the screen, or doesn't have that ticket, it opens Home.
- Each version keeps its own data, such as saved trips and tickets.
- "Reset the prototype" by the pill resets only the version you're looking at. Adding `?reset` to the address does the same.

To change the proposed update, add or replace screens in `proposed` in `screens/index.ts`. Both versions use the same components, so a change to one of those shows in both.

## Show a different situation

The proposed update has demo controls under the pill. On a real phone, the Demo button opens them. They aren't part of the app.

- **Situation** picks what's disrupted. Changing it starts again from the beginning, but keeps the settings in Account.
- **What happens next** changes the end time or ends the disruption. It only shows when one saved trip is disrupted.
- **Phone** shows the app, the lock screen or the phone's home screen. Tapping an alert or the app's icon opens the app.

The sample disruptions are in `data/disruptions.ts`, the rules are in `lib/disruptions.ts` and the words are in `lib/words.ts`. The colours are together under `disruption` in `theme/tokens.ts`.

Good to know when testing:

- Only three sample trips can be disrupted: Home to work, Gym, and Riverside to Millbrook. Trips someone saves themselves always run on time.
- In Plan, the shortcut for a disrupted trip opens its disruption page. Search results don't show the disruption, so they still list the normal times.
- In Notifications, All disruptions covers the same trips as Saved journeys and Recent journeys together.
- If the disruption ends while someone is on Check and pay, the page closes, so they don't buy a ticket they don't need. It also closes if the end time changes and the journey they picked now leaves at a different time.

## Not in the prototype

These need designing, and aren't drawn here:

- A ticket that can't be checked
- No expected end time
- A payment that fails
- No signal
- The new journey being disrupted too
- Refunds, text or email alerts, and tools for staff to publish disruptions

## Travel needs

Three of the eight choices in Account, Travel needs change something:

- **Only show step free journeys** hides the others, in Plan's results and on the disruption page. The sample data says which lines are step free
- **Put my usual line first** and **Fewer changes** change the order. Journeys a ticket covers still come first on the disruption page. In the sample data, these two make a difference in some of Plan's results. My usual line also changes the disruption page once someone has bought a Bus 7 ticket and switched back

The other five only save the choice. They're ideas that need data we don't have:

- Less walking
- Staff to help
- Toilets
- Machines that take cards
- Machines that take cash

## UI kit

Open http://localhost:3000/ui-kit to see every colour, text size and component in one place.

The look is called Harbour: deep sea green, flat cards, and waves with an orange buoy on Home and on tickets. The colours, headings and artwork are all set in `theme/tokens.ts` and `theme/theme.ts`. The font is Hanken Grotesk and the artwork was drawn for this project. Material UI's code sits underneath, so keyboard and screen reader behaviour comes from a tested library.

## Where things are

| Folder | What's in it |
| --- | --- |
| `data/` | The sample network, person, trips and disruptions |
| `lib/` | Journey finding, tickets, the clock, disruptions, travel needs, the two versions and the saved state |
| `screens/` | One file for each screen, and the list of screens in each version |
| `components/ui/` | The UI kit, and the only place that uses Material UI |
| `components/custom/` | The few parts the kit doesn't have, with reasons in [custom components](docs/custom-components.md) |
| `components/shell/` | The phone frame, the lock screen, the phone's home screen, the switch between versions, the demo controls, and navigation |
| `theme/` | Colour, type, spacing and corner radius |
| `app/ui-kit/` | The page that shows the kit. The prototype doesn't link to it |

## What comes from the brief, and what is assumed

| From the brief or research | Assumed for the prototype |
| --- | --- |
| iOS and Android app for a regional rail and bus network | All stops, lines, times, prices and names |
| Home, Plan, Tickets and Account tabs | The layout of every screen |
| People can plan a journey, buy tickets and save favourite trips | Where saved trips appear: Home, Plan and Account |
| | The order of Home: plan a journey and buy a ticket, then saved trips and recent trips as tabs, then travel info |
| A network status page that lists everything | That the status page sits inside the app |
| Notifications can be push, in app only or off, and include marketing | The exact wording of the setting |
| Some people have a monthly pass | Which lines each ticket covers |
| Refunds are handled by a separate team and system | The help and contact screen |

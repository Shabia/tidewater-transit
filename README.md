# Tidewater Transit

A clickable web prototype of the Tidewater Transit app as it is today. It has no disruption feature, on purpose: this is the starting point for one. Everything in it is sample data.

**Status:** approved on 2026-12-24 as the blank starting point for the new feature. See [the brief](docs/brief.md), [its update](docs/brief-update-2.md), [the plan](docs/stage-1-plan.md) and [the AI log](docs/ai-log.md).

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm test`, `npm run lint` and `npm run build` run the checks.

The app's clock is fixed at 07:40 on a weekday. To start again, use "Reset the prototype" below the phone, or add `?reset` to the address on a real phone.

## UI kit

Open http://localhost:3000/ui-kit to see every colour, text size and component in one place.

The look is called Harbour: deep sea green, flat cards, and waves with an orange buoy on Home and on tickets. The colours, headings and artwork are all set in `theme/tokens.ts` and `theme/theme.ts`. The font is Hanken Grotesk and the artwork was drawn for this project. Material UI's code sits underneath, so keyboard and screen reader behaviour comes from a tested library.

## Where things are

| Folder | What's in it |
| --- | --- |
| `data/` | The sample network, person and trips |
| `lib/` | Journey finding, tickets, the clock and the saved state |
| `screens/` | One file for each screen |
| `components/ui/` | The UI kit, and the only place that uses Material UI |
| `components/custom/` | The few parts the kit doesn't have, with reasons in [custom components](docs/custom-components.md) |
| `components/shell/` | The phone frame and navigation |
| `theme/` | Colour, type, spacing and corner radius |
| `app/ui-kit/` | The page that shows the kit. The prototype doesn't link to it |

## What comes from the brief, and what is assumed

| From the brief or research | Assumed for the prototype |
| --- | --- |
| iOS and Android app for a regional rail and bus network | All stops, lines, times, prices and names |
| Home, Plan, Tickets and Account tabs | The layout of every screen |
| People can plan a journey, buy tickets and save favourite trips | Where saved trips appear: Home, Plan and Account |
| | The order of Home: plan a journey, then saved trips, recent trips and travel info as tabs |
| A network status page that lists everything | That the status page sits inside the app |
| Notifications can be push, in app only or off, and include marketing | The exact wording of the setting |
| Some people have a monthly pass | Which lines each ticket covers |
| Refunds are handled by a separate team and system | The help and contact screen |

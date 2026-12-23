# Tidewater Transit

A clickable web prototype of the Tidewater Transit app as it is today. It has no disruption feature, on purpose: this is the starting point for one. Everything in it is sample data.

**Status:** stage 3 of 4. Every screen is built. The final check is still to do. See [the plan](docs/stage-1-plan.md), [the brief](docs/brief.md) and [the AI log](docs/ai-log.md).

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm test`, `npm run lint` and `npm run build` run the checks.

The app's clock is fixed at 07:40 on a weekday. To start again, use "Reset the prototype" below the phone, or add `?reset` to the address on a real phone.

## Where things are

| Folder | What's in it |
| --- | --- |
| `data/` | The sample network, person and trips |
| `lib/` | Journey finding, tickets, the clock and the saved state |
| `screens/` | One file for each screen |
| `components/ui/` | The only place that uses Material UI, a stand-in kit |
| `components/custom/` | The few parts the kit doesn't have, with reasons in [custom components](docs/custom-components.md) |
| `components/shell/` | The phone frame and navigation |
| `theme/` | Colour, type, spacing and corner radius |

## What comes from the brief, and what is assumed

| From the brief or research | Assumed for the prototype |
| --- | --- |
| iOS and Android app for a regional rail and bus network | All stops, lines, times, prices and names |
| Home, Plan, Tickets and Account tabs | The layout of every screen |
| People can plan a journey, buy tickets and save favourite trips | Where saved trips appear: Home, Plan and Account |
| A network status page that lists everything | That the status page sits inside the app |
| Notifications can be push, in app only or off, and include marketing | The exact wording of the setting |
| Some people have a monthly pass | Which lines each ticket covers |
| Refunds are handled by a separate team and system | The help and contact screen |

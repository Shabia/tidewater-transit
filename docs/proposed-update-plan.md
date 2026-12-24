# Proposed update: plan

Status: approved on 24 December 2026, with all five suggested answers.

This is stage 1 of `build-proposed-update.md`. The pictures are in [the screens file](../reference/proposed-update-screens.html). "The document" below means `build-proposed-update.md`.

## Questions

Each has a suggested answer. If all the suggestions are right, approving the plan is enough.

1. **Plan still shows the 07:47 as on time.** Home says it's 40 minutes late, but searching for the same trip in Plan, or tapping its shortcut there, shows a normal 07:47. The document doesn't mention this.
   *Suggested:* the Plan shortcut for a disrupted trip opens the disruption page. Search results and Journey details stay as they are, and the README says so.
2. **"All disruptions" has no meaning yet.** There are no words or pictures for an alert about a route Sam doesn't use.
   *Suggested:* ticking it counts as ticking Saved journeys and Recent journeys. It sends no alerts about other routes.
3. **Step free in normal planning.** "Only show step free journeys" has to work in Plan results, but there's step free data only for the disruption journeys. Without more, it would hide everything.
   *Suggested:* made-up data. Coast Line, Valley Line and Bus 12 are step free, and Bus 40 isn't confirmed. Results use the same words as the disruption page, with no new icons.
4. **Trips with no sample journeys.** If someone saves another trip on the Coast Line, such as Fenwick Park to Eastgate, it's affected too, but there are no times for it.
   *Suggested:* only the three trips in the document can be disrupted, and the README says so. Making up times for every pair of stops would be a lot of invented data.
5. **Which app to compare Current version with.** `current-app-v1` is from before the Home tabs and the Harbour look, so today's Current version wouldn't match it.
   *Suggested:* tag the last commit before this plan `current-app-v3` and compare with that.

## Where the pictures and the document disagree

| Where | Picture | Document | What gets built |
| --- | --- | --- | --- |
| Step free icon for screen readers (18 to 21, 26, 31, 35) | "Step free" or "Step free not confirmed" | "Step free", "Not step free" or "Step free not known" | The picture. Shabia's decision, 24 December 2026 |
| Travel needs (4) | Only show step free journeys is ticked | All eight start off | The document |

## Words that are only in the pictures

They aren't in the Copy table, so they come from the pictures: "Your train", "Your {time} train", "Your journey", "Your original trip", "{number} min journey", "{time} {line} train", and "Card ending 4242".

## Worth knowing

- **Two travel needs won't change the disruption page.** In the sample data the replacement bus is already first, and every journey is direct. "Put my usual line first" and "Fewer changes" will work and have tests, but on screen you'd only see them in some Plan results.
- **The proposed update opens on a disruption**, because that's the default situation. That's the first thing people will see at the live address.
- **At 06:30, the 07:47 isn't really the next train.** Trains leave every 15 minutes from 06:32. The disrupted card shows only the 07:47, as in screen 13.
- **The new colours pass** at their planned sizes, by calculation. The lowest is the new ticket pill, 4.9 to 1. At the very bottom of the lock screen, white on the background is 4.1 to 1, so no small text goes there.

## Files

### New

| File | What's in it |
| --- | --- |
| `data/disruptions.ts` | The disruption records, and separately what isn't in them yet. The journeys, situations and updates |
| `lib/disruptions.ts` | Matches trips, leaves journeys out, orders and labels them, and works out where alerts show |
| `lib/proposed-state.ts` | What the proposed update remembers on top of the app: situation, what's happened, switches, closed alerts and settings |
| `screens/proposed/` | Home, Plan, Results, Disruption, Your journey, Check and pay, Account, Notifications, Travel needs and Network status |
| `components/shell/demo-controls.tsx` | Situation, What happens next and Phone |
| `components/custom/lock-screen.tsx`, `components/custom/phone-home.tsx` | The parts of the phone outside the app |
| `tests/disruptions.test.ts`, `tests/proposed-state.test.ts` | The rules, switching, paying, settings and updates |

### Changed

| File | Change |
| --- | --- |
| `screens/index.ts` | Points the proposed update at its own screens |
| `lib/app-state.ts` | Adds the new screens to the list of screens |
| `lib/prototype.ts`, `lib/saved-state.ts` | Hold and save the extra state, for the proposed update only |
| `components/shell/` | A clock that can change, the demo controls, the alert inside the app, and the fixed Switch button |
| `theme/tokens.ts`, `theme/theme.ts`, `theme/contrast.ts` | The new colours, in one group, with their contrast tested |
| `app/ui-kit/page.tsx`, `docs/custom-components.md`, `README.md`, `docs/ai-log.md` | Kept up to date at each stage |

The current version keeps its own screens. Shared components only gain options that are off unless asked for.

## Components

**Reused as they are:** screen header, tab bar, sections, text, lists of rows, link button, journey parts, status messages.

**Reused with a new option:** Home's tabs (red number), buttons (orange, and a small outlined one), lists of links (coloured icon).

**New, in `components/ui/`:**

| Component | Used for |
| --- | --- |
| Message panel | The red alert, "You've switched", Your journey on Home, and "running again" |
| Trip card with buttons | A disrupted, switched or running again trip. The card and its button are separate, so each can be reached by keyboard |
| Journey times | Leaves, Journey time and Arrives, stacked when text is large |
| Journey choice | The radio list under "If you switch" |
| Pill | Ticket valid, New ticket, Running again, Usual route and Arrives first |
| Step free icon | Says "Step free", or "Step free not confirmed" when it's crossed out. Those are the only two |
| Pill bar | Push, In app only and Off. A radio group, so it uses the arrow keys |
| Tick list | Notifications and Travel needs |
| Action bar | The Switch button, fixed above the tabs |

## How it will behave where the document is silent

**Moving around**
- Back from the disruption page returns to wherever it was opened. From the lock screen, that's Home.
- Back from Your journey goes to Home, as in the user flow.
- Back from Check and pay returns to the disruption page with the journey still picked.
- On Home, the alert itself isn't a button. With no other way, the disruption page opens from the card or the lock screen.

**Trips**
- A trip that's both saved and recent shows as disrupted in both tabs, but counts once in "2 of your trips are disrupted".
- Alerts use the trip's name, so renaming it changes the alert. Deleting a trip removes its alert, unless it's also a recent trip.

**Alerts**
- Once someone switches, that trip has no lock screen alert, badge or alert inside the app until the disruption ends.
- With alerts off, Home doesn't say "Running again" either. It shows the new times.
- With alerts off, the Network status row on Home is plain, as in screen 39.
- With no other way, the alert inside the app also says "No alternative routes available" in place of the button.
- Account shows the Disruption alerts setting next to Notifications.

**Updates**
- If someone has switched, Your journey quietly shows the latest arrival for their original train. Nothing announces it.
- If a journey is picked when the end time changes, it stays picked and the button shows its new time.

**Demo controls**
- Situation is a dropdown, so the controls fit beside the phone in a short window.
- On a real phone there's no room beside the pill, so a "Demo" button replaces Reset and opens a panel with the controls and Reset.
- Changing the situation keeps Notifications and Travel needs. Saved trips, recent trips and tickets go back to the sample data, or a deleted trip could leave a situation with nothing to show.
- "No step free journeys" doesn't turn the setting on by itself. The controls say it's needed.

**Other**
- Network status lists Valley Line as "Delays. Broken down train.", to match how Coast Line is written.
- The opened Android alert isn't pictured. It will use the same card, with a button for each trip.
- The sample Valley Line day ticket is already active and ends at midnight.
- "Nothing disappears by itself" covers everything new. The app's existing confirmations still clear after six seconds.

## Stages

As in the document: 2 data and rules, 3 Home and the disruption page, 4 switching and paying, 5 settings, 6 alerts, 7 updates, 8 check. Each ends with a commit, a line in the AI log and a stop. Nothing is pushed or deployed until Shabia says so.

The settings screens come in stage 5, but the rules behind them are written and tested in stage 2.

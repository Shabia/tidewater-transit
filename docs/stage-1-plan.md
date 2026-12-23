# Stage 1: plan

Status: waiting for approval. No app code has been written.

## Brief fields

| Field | Value |
| --- | --- |
| Design system | Material UI, as a stand-in until the final kit is chosen |
| Code library | `@mui/material` 9.6, with `@mui/icons-material` |
| Figma file | None yet |

Material UI is based on Material Design 2, so it won't look exactly like the reference file, which is based on Material 3.

## Making the kit easy to swap

- Screens import only from `components/ui/`, never from Material UI directly. A lint rule enforces this.
- Colour, type, spacing and corner radius live in one file, `theme/tokens.ts`.
- Data, journey finding and saved state don't depend on the kit.

Changing kit means rewriting `components/ui/` and `theme/`. Some layouts may still need adjusting to suit the new kit.

## Components by screen

Every screen also uses `AppBar`, `Toolbar`, `Typography` and `BottomNavigation`. Screens below the first level add an `IconButton` for back.

| Screen | Material UI components |
| --- | --- |
| Home | `Card`, `CardActionArea`, `Button`, `List`, `ListItemButton` |
| Plan | `Chip` (saved trips), `TextField` with a native select, `TextField` (time), `Button`, `Alert` (errors) |
| Journey results | `Card`, `CardActionArea`, `Chip` (lines), `IconButton` (save) |
| Journey details | `Chip`, `Button`, custom journey parts |
| Tickets | `Card`, `CardActionArea`, `Button` |
| Buy a ticket | `TextField` with a native select, `RadioGroup`, `Radio`, `FormControlLabel`, `Button`, `Alert` |
| Check and pay | `Card`, `List`, `Button` |
| Ticket | `Card`, `Button`, custom sample code |
| Account | `List`, `ListItemButton` |
| Personal details, Payment card | `List`, `ListItem` |
| Saved trips | `List`, `TextField` (name), `IconButton` (delete), `Snackbar` (undo) |
| Notifications | `RadioGroup`, `Radio`, `FormControlLabel` |
| Help and contact | `Typography`, `Button` |
| Network status | `List`, `ListItem` |

Confirmations use `Snackbar` throughout.

## What the kit doesn't cover

| Custom component | Reason |
| --- | --- |
| Phone frame and status bar | Only used to present the prototype on a computer |
| Journey parts | The kit's `Stepper` shows progress through a task, not stops on a route |
| Sample ticket code | The kit has no ticket code |
| Reset control | Sits outside the app, so it isn't part of the kit's job |

## Kit defaults to change for accessibility

| Default | Change |
| --- | --- |
| Field borders are about 1.7 to 1 against white | Darken to at least 3 to 1 |
| Small icon buttons and chips can be under 44 pixels | Set a 44 pixel minimum |
| Focus is shown mainly by a ripple | Add a visible focus ring |
| Button text is in capitals | Turn off, to keep sentence case |

The main blue on white is 4.6 to 1, which passes.

## Decisions to approve

Each has a proposed answer. Approving the plan approves these too.

1. **Ticket lines.** In the reference, buying from a journey always prices the first journey after 07:40. For 35 of the 90 stop pairs, that can sell a ticket for different lines from the journey chosen. *Proposed:* use the lines of the journey chosen. Buying from the Tickets tab still uses the first journey.
2. **Tab memory.** The reference resets Plan each time it's opened. The brief says each tab remembers its place. *Proposed:* follow the brief.
3. **After paying.** The new ticket opens in Tickets. *Proposed:* the tab the person bought from goes back to the screen before Buy a ticket, so they can't pay twice by returning to it.
4. **Help and contact.** The reference has a "Delays" section that links to Network status. *Proposed:* keep it. It names no line and gives no live information.
5. **Reset on a real phone.** There's no space outside the frame there. *Proposed:* opening the address with `?reset` on the end resets it.
6. **Dark mode.** The reference has one, but the brief doesn't ask for it. *Proposed:* light only.

## Data and tests

- `data/network.ts` holds the lines, stops, travel times, frequencies and the network status list, all typed.
- `lib/find-journeys.ts` finds journeys. It doesn't read the status list, so the Coast Line delay can't reach Home, Plan or journey screens.
- Tests cover a direct journey, one change, the 07:40 limit, no journeys left that day, at most six results, and Home to work showing 07:47, 08:02 and 08:17.

## Next stage

Foundation: tokens, phone frame, tabs, navigation and data, with Home working.

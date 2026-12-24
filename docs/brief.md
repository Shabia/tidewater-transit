# Build the current Tidewater Transit app

Instructions for Claude Code. Build a clickable web prototype of the app **as it is today**. A new feature will be added later on a separate branch, so this version has to stay a clean starting point.

## Fill in before you start

- **Design system or UI kit:** [name and link]
- **Matching code library:** [for example @mui/material, or "none"]
- **Figma file, if there is one:** [link]

If any of these are still blank, stop and ask me.

## Files

- `reference/current-app-reference.html`: a working version of the same app. Use it for behaviour, sample data and wording. Don't copy its styling. The look comes from the UI kit above.

Don't ask for or read the survey export or research files. You don't need them for this, and they're confidential.

## Rules

1. **Don't add any disruption feature.** No alerts, no warnings on trips, no alternative journeys and no ticket validity comparison. The missing help is the problem the next version solves.
2. Use one design system throughout. Use its components before making your own, and its tokens for colour, type, spacing and corner radius. List any custom component in `docs/custom-components.md` with the reason.
3. Don't invent extra features. If something is unclear, ask me.
4. Use British English and sentence case.
5. No real payments, sign in, analytics or outside data. Everything is sample data.
6. Meet WCAG 2.2 AA.

## Stack

- Next.js, React and TypeScript, ready to deploy on Vercel
- The UI kit's own code library if it has one. If not, Tailwind CSS with the kit's values set as tokens
- State in React, saved to localStorage, with a reset option outside the phone frame
- Add a `noindex` robots tag

## Layout

- On a computer, show the app in a phone frame about 390 by 800 pixels, centred on a plain background.
- On a real phone, fill the screen with no frame.
- Fix the app's clock at **07:40 on a weekday**, so the demo is the same every time.
- Four tabs at the bottom, always visible: **Home, Plan, Tickets, Account**. Each tab remembers its place. Tapping the current tab returns to its first screen.
- Screens below the first level have a back button.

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

Put this table in the README.

## Screens

### Home

In this order:

1. Greeting
2. Two buttons side by side: **Plan a journey** (filled) opens the Plan tab, and **Buy a ticket** (outlined) opens the Buy a ticket screen directly. If they don't fit side by side, such as with large text, they stack
3. Two tabs, with Saved trips open by default:
   - **Saved trips:** each trip shows its name, from, to and next three departures. Tapping one opens its journey results. An "Edit saved trips" link below opens the full list. Empty state when nothing is saved: explain how to save a trip
   - **Recent trips:** up to three
4. **Travel info** heading with a link to Network status, whichever tab is open

### Plan
- **Saved trips** as shortcuts at the top. Tapping one opens its journey results
- From and To, with a swap action
- Day (Today or Tomorrow) and "Leave after" time
- Find journeys button
- Errors shown on the page: same stop chosen twice, or no time chosen

### Journey results
- From, to, day and time
- Up to six journeys with leave and arrive times, length, lines used, and direct or number of changes
- Save or remove trip
- Empty state when there are no more journeys that day

### Journey details
- Each part of the journey: line, stops, times, and where to change
- Buy a ticket
- Save or remove trip
- Opening this screen adds the trip to Recent trips

### Tickets
- List of tickets, including a sample monthly pass
- Buy a ticket

### Buy a ticket, then Check and pay
- From, To, and ticket type: single, day ticket or monthly pass, each with its price and the lines it covers
- Summary, sample card and Pay button
- After paying, open the new ticket and confirm it was bought

### Ticket
- Type, route, lines covered and when it ends
- Single and day tickets need activating first. Then show a code clearly labelled as a sample

### Account
- Personal details (sample)
- **Saved trips:** rename or delete, with undo after deleting
- **Notifications:** one setting, push, in app only or off, covering every message including offers
- Payment card (sample)
- Help and contact, which says refunds are handled on a separate website

### Network status
- One long list of every line and route, in alphabetical order
- Coast Line shows "Delays. Signal failure."
- No filter, no link to saved trips and no suggestions. This is deliberate

**The key check:** the Home to work trip uses Coast Line. Home must still show it as normal, with no hint of the delay.

## Sample data

Use the lines, stops, travel times and frequencies in the reference file. Keep them in one typed file, `data/network.ts`, so the next version can add disruptions without changing the screens. Keep journey finding in its own function with a few tests.

| Item | Value |
| --- | --- |
| Person | Sam Taylor, sam@example.com |
| Saved trip 1 | Home to work: Northquay to Harbour Central |
| Saved trip 2 | Gym: Harbour Central to University |
| Recent trip | Riverside to Millbrook |
| Ticket | Monthly pass, valid on Coast Line |
| Card | Ending 4242 |

## Accessibility

- Use the `wcag-2.2-aa` skill for all interface work in this project
- Text contrast at least 4.5 to 1, and 3 to 1 for large text, icons and control edges
- Touch targets at least 44 by 44 pixels
- Everything works by keyboard, with a visible focus ring
- Screen readers hear the screen title after each move, the selected tab, errors and confirmations
- Never use colour alone to show status
- Still usable with text at 200%
- Respect reduced motion

## Work in stages, and stop after each one

1. **Plan.** List the components you'll use from the kit for each screen, and anything the kit doesn't cover. Wait for my approval.
2. **Foundation.** Tokens, phone frame, tabs, navigation and data. Show me Home.
3. **Screens.** Plan, results, details, tickets, account and network status.
4. **Check.** Go through the list below, fix what fails and give me the results, including anything you couldn't test.

After each stage, add a line to `docs/ai-log.md`: date, time, what I asked for, what you made, what was wrong, what I changed or rejected, and how it was checked. Record real mistakes only. Never invent one.

## Finished when

- [ ] All four tabs work, with no dead buttons
- [ ] A trip can be planned, saved, opened from Home and from Plan, renamed, deleted and restored
- [ ] A ticket can be planned for, bought, activated and viewed
- [ ] The notification setting changes and stays after a reload
- [ ] Network status shows the Coast Line delay, and nowhere else does
- [ ] There's no disruption feature anywhere
- [ ] Only the chosen design system is used
- [ ] It works at 360 pixels wide and in the phone frame
- [ ] Keyboard, screen reader labels, contrast and 200% text are checked
- [ ] The build passes with no errors

## When I approve it

Commit it, tag it `current-app-v1`, then create a branch called `disruption-feature`. All new design work happens on that branch. Don't deploy until I ask.

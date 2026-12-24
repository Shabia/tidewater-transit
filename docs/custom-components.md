# Custom components

Everything else is Material UI's code with this project's own look, used through `components/ui/`.

| Component | Where | Reason |
| --- | --- | --- |
| Phone frame and status bar | `components/shell/phone-frame.tsx` | Only used to present the prototype on a computer. The kit has nothing for this |
| Prototype controls | `components/shell/controls.tsx` | The switch between versions and the reset button, kept outside the app. Both are made from the kit's buttons |
| Demo controls | `components/shell/demo-controls.tsx` | Sets up what the proposed update shows, for whoever is testing the prototype. Kept outside the app, and made from the kit's dropdowns, buttons and switch |
| Lock screen | `components/shell/lock-screen.tsx` | Shows how alerts look on an iPhone and on Android. It's outside the app, so the kit has nothing for it |
| Phone home screen | `components/shell/phone-home.tsx` | Shows the number on the app's icon. The other icons are plain squares that can't be pressed |
| App icon | `components/shell/app-icon.tsx` | The app's icon, for the two above. Drawn with colours from the theme |
| Switch | `components/ui/toggle.tsx` | The kit's toggle buttons joined in a pill, without its group. With the group, Tab reaches only one button and the arrow keys move between them, which nothing on the page says |
| Message | `components/ui/message-panel.tsx` | An alert that stays on the page. The kit's `Alert` interrupts screen readers when it appears, and these are announced politely instead |
| Trip with a button | `components/ui/status-card.tsx` | The kit's tappable card is one big button, and a button can't hold another one. Here the arrow is the button, its target covers the card, and See other ways sits in front |
| Journey times | `components/ui/journey-times.tsx` | When a journey leaves and arrives, how late it is, its ticket and whether it's step free. The kit has nothing for this. The columns stack when text is large |
| Journeys to choose from | `components/ui/journey-choice.tsx` | The kit's radio buttons, with journey times as the labels. One name for each reads out everything needed to choose |
| Service name | `components/ui/service-name.tsx` | A train or bus with its icon, used in the two above and on Your journey |
| Label | `components/ui/pill.tsx` | Ticket valid, New ticket, Usual route and Arrives first. The kit's `Chip` doesn't grow with large text |
| Step free icon | `components/ui/step-free.tsx` | The kit's wheelchair icons, with the words "Step free" or "Step free not confirmed" for screen readers |
| Pill bar | `components/ui/pill-bar.tsx` | Push, In app only and Off. Real radio buttons in a pill, so the arrow keys work. The kit's toggle buttons aren't radio buttons |
| Tick list | `components/ui/tick-list.tsx` | The kit's tick boxes in a named group, with an icon beside each if needed |
| Journey parts | `components/custom/journey-parts.tsx` | The kit's `Stepper` shows progress through a task, not stops on a route |
| Sample ticket code | `components/custom/sample-code.tsx` | The kit has no ticket code |
| Ribbon | `components/ui/ribbon.tsx` | The waves and buoy behind the greeting on Home and along the top of a ticket, drawn from shapes in the theme. Decoration only, so screen readers skip it |

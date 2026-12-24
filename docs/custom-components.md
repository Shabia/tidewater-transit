# Custom components

Everything else is Material UI's code with this project's own look, used through `components/ui/`.

| Component | Where | Reason |
| --- | --- | --- |
| Phone frame and status bar | `components/shell/phone-frame.tsx` | Only used to present the prototype on a computer. The kit has nothing for this |
| Prototype controls | `components/shell/controls.tsx` | The switch between versions and the reset button, kept outside the app. Both are made from the kit's buttons |
| Demo controls | `components/shell/demo-controls.tsx` | Sets up what the proposed update shows, for whoever is testing the prototype. Kept outside the app, and made from the kit's dropdowns, buttons and switch |
| Switch | `components/ui/toggle.tsx` | The kit's toggle buttons joined in a pill, without its group. With the group, Tab reaches only one button and the arrow keys move between them, which nothing on the page says |
| Journey parts | `components/custom/journey-parts.tsx` | The kit's `Stepper` shows progress through a task, not stops on a route |
| Sample ticket code | `components/custom/sample-code.tsx` | The kit has no ticket code |
| Ribbon | `components/ui/ribbon.tsx` | The waves and buoy behind the greeting on Home and along the top of a ticket, drawn from shapes in the theme. Decoration only, so screen readers skip it |

# Custom components

Everything else is Material UI's code with this project's own look, used through `components/ui/`.

| Component | Where | Reason |
| --- | --- | --- |
| Phone frame, status bar and reset | `components/shell/phone-frame.tsx` | Only used to present the prototype on a computer. The kit has nothing for this. The reset button itself is the kit's |
| Journey parts | `components/custom/journey-parts.tsx` | The kit's `Stepper` shows progress through a task, not stops on a route |
| Sample ticket code | `components/custom/sample-code.tsx` | The kit has no ticket code |
| Ribbon | `components/ui/ribbon.tsx` | The waves and buoy behind the greeting on Home and along the top of a ticket, drawn from shapes in the theme. Decoration only, so screen readers skip it |

# Brief, update 2

These changes replace the matching parts of [the brief](brief.md). They come from Shabia's message, because the updated `build-current-app.md` hasn't been added to the project yet. The updated reference file has.

## Home

Home changed again on 24 December 2026. [The brief](brief.md) describes it as it is now, along with this sample data.

## Sample data

| Item | Value |
| --- | --- |
| Saved trip 2 | Gym: Harbour Central to University |
| Recent trip | Riverside to Millbrook |

If old sample data is saved in the browser, the app must still open. The reset option loads the new data.

## Rules

- Everything else stays as it is, including saved trips on the Plan tab.
- No disruption alerts, warnings or alternative journeys.
- Home still shows the Home to work trip as normal. The Coast Line delay only appears in Network status.
- The Home tabs work with the arrow keys, and screen readers hear which tab is selected.
- When Home is approved, commit it and tag it `current-app-v2`. Don't deploy.

## UI kit

Shabia chose the look of [Stripe's website](https://stripe.com/gb) from eight screenshots. It replaces the plain Material UI look.

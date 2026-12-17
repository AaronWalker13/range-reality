# Range Reality

A browser-based EV range calculator for answering one question: **how far can I drive and still arrive with my chosen reserve?**

![A white EV on a winding mountain road](road.png)

Open [index.html](index.html) in a browser. No build, account, API key, or vehicle connection is required.

## Try it

1. Enter your vehicle’s advertised full-charge range in miles or kilometers.
2. Set the departure and arrival charge. The orange portion of the battery is your arrival reserve. Green is available for the trip.
3. Adjust efficiency relative to rated distance per unit of energy. At 90%, each unit of energy takes you 90% as far as advertised.

A 300-mile vehicle starting at 80% and finishing at 10% uses 70 percentage points of charge. At 90% efficiency, the estimate is **300 × 0.70 × 0.90 = 189 miles**, or 63% of advertised range.

The calculator assumes charge and distance scale linearly. It rounds the displayed rated distance when changing units and calculates from that visible value. It does not model elevation, battery health, HVAC or weather separately. Use a vehicle’s live forecast and plan charging stops with a safety margin.

## Engineering

- [range.js](range.js) contains the pure calculation. [app.js](app.js) handles input limits, rendering, unit conversion and shareable URL parameters.
- Native sliders support arrow keys, Home and End. The battery has a text legend and respects reduced-motion preferences.
- [drive.js](drive.js) draws a moving EV over the landscape using Canvas and cubic interpolation. The drive is illustrative, not a speed or energy simulation. Pause it with the control beside the estimate. Reduced-motion users start with a still scene.
- All assets are local. The illustration was generated for this project. No analytics or server-side storage.
- Run `node --test range.test.js` with Node.js 20+ to check the example, invalid values, and all 5,151 valid whole-percentage charge windows.

## Hosting

For GitHub Pages, publish the repository root from the main branch. Open the resulting HTTPS site before using Share with other people. A local file link only works on a machine with the same path.

Example URL parameters: `?unit=mi&range=300&start=80&end=10&efficiency=90`.

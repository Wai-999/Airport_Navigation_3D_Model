# Release checks

Tests use a fictional flight profile. No airline or airport transaction is performed.

| Check | Method | Coverage |
|---|---|---|
| Journey and baggage logic | Node test runner | Forward order, blocked steps, exact dimensions, excess weight, checked totals and incomplete measurements |
| Private trip handling | Node and browser tests | Date offsets, midnight rollover, field filtering, import, opt-in persistence, erasure and network request checks |
| Passenger content | Four languages × four journeys × six stations | Required fields and source URL presence. Browser checks open each English detail panel and verify the expected link. |
| Navigation | Playwright Chromium | Drag, zoom, focus, route visibility, full screen, walking, seated view, tour, 2D and unavailable WebGL |
| Offline | Production preview and Pages | Open online, wait for the service worker, disconnect, reload and check that the 3D view and saved state return |
| Phone layout | Chromium touch emulation at 390 × 844 | Step sheet, selection, walkthrough, mode switching and journey switching |
| Additional interactive checks | Chromium and WebKit at 844 × 390 and 390 × 844 | Landscape menu, reading a practice flight display and completing the four-stage bag handoff |

These checks passed on the local release preview. The deployed site has also been exercised using the Chromium smoke suite. A local preview initially missed cached assets on offline reload because the browser sent a different Origin header. The worker now matches versioned, project-scoped static files independently of that header.

## Limits

The floor geometry is illustrative and operating assignments are unverified. The prototype has no live location service, live flight feed, measured distances, validated accessible routes, or continuous navigation across real floors. A successful rehearsal does not confirm an actual passenger procedure. Gate changes support manual notes and conditional guidance.

Browser emulation does not establish performance or compatibility on physical phones. Battery use, thermal throttling, long-term offline storage, real passenger orientation, screen-reader testing and formal translation review are outstanding. Verify current operating conditions with the airport or airline.

## Photo comparison

The production preview loaded 24 distinct local photos after disconnecting from the network. Browser checks confirmed that each photo decoded, had two attribution links and supported the manual confirmation flow. They also exercised selecting another landmark, smartphone sizing and stopping a simulated camera preview. No physical camera or biometric processing was used. Camera use and actual signage were not field-tested.

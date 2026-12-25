# Airpath

[Open the airport rehearsal](https://wai-999.github.io/Airport_Navigation_3D_Model/) · [Passenger guidance and sources](RESEARCH.md)

Explore two illustrated airport terminals and practice four international journeys between Incheon and Suvarnabhumi. Each route has six stops. Choose **Walk** for a passenger view or **Start tour** to move automatically. Drag to turn, scroll or pinch to zoom the overview and select any marker to preview a stop. The 2D sequence works without WebGL.

## Scope

This is a practice model. It compresses multiple floors and separated passenger areas into a short aisle. The route connects teaching stations. It cannot show your physical position, calculate walking time, route around a closure or verify a counter, gate or belt. Use official displays and airport staff in the terminal. The airport labels describe the main hall for each journey, not the precise floor of each station.

The steps, signage vocabulary and travel phrases support English, Burmese, Korean and Thai. Some tools and quizzes use English. Device speech support varies. A seat-height view changes the camera only. Ask the airport for accessibility assistance and confirmed routes.

## Trip and privacy

The site starts with fictional practice flights. **My trip → Import trip** reads a local JSON file. Flight details stay in memory unless you choose to remember them in browser storage. Use Erase to remove the imported trip. Avoid remembering a trip on shared devices. Manual counter, gate and belt entries last for the session. Progress, checklist selections and baggage measurements are stored separately on this browser. Clear site data to erase all settings and offline content.

The trip schema uses a legs array with two entries in the order ICN–BKK and BKK–ICN. Each entry has flight and airline strings, depart and arrive ISO timestamps including UTC offsets, personal and cabin arrays of three dimensions in centimeters, combinedKg, checkedKg and checkedCm as positive numbers, and an optional short note. Only use a file you trust. Keep real travel records outside the repository. For a synthetic example see [the tests](tests/logic.test.js).

After the first successful online visit, open **Practice layout** to check offline readiness. Install from your browser if supported. The bundle contains the procedural models, instructions, translations and code. External references and flight boards require an internet connection. Browser storage is subject to eviction. Close old tabs and reopen online to activate a pending update.

## Develop

Use Node.js 24 and npm. Run the following commands from the repository root.

```sh
npm ci
npm test
npm run build
npm run preview -- --port 4174
```

Open [the local production preview](http://localhost:4174/Airport_Navigation_3D_Model/). For interactive development use npm run dev. The production build generates the offline worker. Airport geometry and aircraft use Three.js. React manages instructions, progress and tools. Inter and Noto Sans Myanmar are bundled from Fontsource.

## Publish

Enable GitHub Actions as the Pages source. A push to main or a manual run of [Publish Airpath](.github/workflows/pages.yml) tests and builds the application, then uploads only dist to GitHub Pages. The base path in vite.config.js must match the project name including case. Keep index, assets, manifest and worker in the same project scope. Use the workflow's deployment URL to check all view modes and reload offline. To roll back, revert the relevant commit on main and let the workflow publish the verified build again.

## Browser checks

With the production preview running, run `npx playwright install chromium` and then `node tests/smoke.mjs`. To check another deployment, set `PREVIEW_URL` to its full URL including the project path and trailing slash. The test loads a fictional profile in a temporary browser context and simulates an offline reload.

[See the test scope and known gaps](QA.md). Open **Step details → Practice this step** to try a decision in the guide. The departure board exercise and bag handoff use fictional examples even if you have imported a real trip.

## Photo guidance on site

Tap the picture in the active step to open **Photo guide**. Compare its caption with the current overhead sign, floor and flight display. Select **I’m here** only after confirming the location yourself. The guide records the confirmation time in the airport’s timezone for this session, shows your next task, and stays in photo mode when you move forward. Choose **Doesn’t match** to find a different step by sign, or ask staff.

Each of the 24 stops has a [credited reference photograph](PHOTOS.md). Fourteen show the relevant area and ten show a related view. Dates range from 2007 to 2026. Ignore old assignments, airline locations and procedures in the pictures. The live preview on the entrance and onward transport steps is optional. It uses the device camera only on request. Aim at signs in permitted public spaces while stationary. The app does not store video, upload frames or perform visual localization.

For current indoor directions, use [Incheon Airport+](https://www.airport.kr/ap_en/6636/subview.do?enc=Zm5jdDF8QEB8JTJGYmJzJTJGYXBfZW4lMkY5MzclMkYxMzgyMTclMkZhcnRjbFZpZXcuZG8lM0Y%3D) or [SAWASDEE by AOT](https://suvarnabhumi.airportthai.co.th/service/transportation/detail/1295). These services are separate from the practice model. Their availability and route guidance depend on the airport and your device.

Run `node tests/photos.mjs` with the same preview settings as the other browser checks. It uses a synthetic camera and no physical camera.

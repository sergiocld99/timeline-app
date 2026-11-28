# SDD: Current-Time Travel Positions Map

## ✅ Status: Implemented

Desktop-only companion to the animated timeline on the Travels page. A new button below `AnimateTimelineBtn` applies a `currentTime` filter through `useTravelFilter`, keeping travels whose backend-provided wall-clock `timeWindow` contains the current time (hours and minutes, day ignored). It draws one interpolated point per active travel on `TravelMap` and shows the same subset in the travel table and the stats charts. The captured `HH:MM` appears in the normal `Remove Filter: HH:MM` chip; clicking play only switches how the map renders the already-filtered subset.

## 🎯 Objective

Answer "where would each of my travels be right now?" with a single enriched field per travel, so every client (web, Android, etc.) can compare against its current time without re-deriving the wall-clock window from timestamps. The backend already enriches `Travel` responses; this feature adds `timeWindow` there and lets the frontend only compare the current minute and interpolate along the populated waypoints. No new route or storage is needed.

## 🏗️ Proposed Architecture

| File | Role |
| :--- | :--- |
| `backend/services/timeService.js` | `getTimeWindow(startTime, endTime)` derives minutes since midnight, span and midnight wrap from baked Argentina wall-clock digits. |
| `backend/services/travelService.js` | `enrichTravels` adds `timeWindow` to every returned travel. |
| `backend/API_DOCUMENTATION.md` | Documents the new enriched field on `GET /api/travels`. |
| `src/types/travel.d.ts` | `TimeWindow` shape and the required `Travel.timeWindow` field. |
| `src/types/stats.d.ts` | `FilteringData` gains the `currentTime` variant carrying minutes since midnight. |
| `src/hooks/useTravelFilter.ts` | Applies the `currentTime` filter, exposes the `HH:MM` chip name and the captured `currentTimeMinutes`, and clears them with any other filter. |
| `src/utils/travelCurrentTime.ts` | Reads the current minute as UTC, compares it with `travel.timeWindow`, formats the chip name, interpolates along the shared waypoint legs and builds the active-position list. |
| `src/utils/travelWaypoints.ts` | Shared `getTravelWaypoints` / `getTravelLegs` used by both the animation and the current-time points. |
| `src/components/map/useSegments.tsx` | Uses the shared legs instead of its former local waypoint builder. |
| `src/components/buttons/CurrentTimeBtn.tsx` | Clock toggle button, following the existing icon-button pattern. |
| `src/components/map/CurrentTimeMarkers.tsx` | Renders one pulsing `Marker` per interpolated position inside `TravelMap`, with no popup on click. |
| `src/components/map/TravelMap.tsx` | Accepts optional `currentTimePositions`, swaps the static-map children and the empty-state message, injects the pulse keyframes. |
| `src/components/pages/TravelsPageClient.tsx` | Calls `onFilter({ type: "currentTime", value })` on click and derives the map positions from the hook-owned `currentTimeMinutes` and `filteredTravels`, passing that single subset to `TravelMap`, `TravelTable` and the stats charts. |
| `src/types/map.d.ts` | `TravelMapPosition` and `TravelLeg` shared shapes. |
| `messages/en.json`, `messages/es.json` | Empty-state copy only. |

Statistics-service: unchanged.

### Component Changes

| Component | Description of Changes |
| :--- | :--- |
| `frontend` | New button, time-window consumers, map markers layer, one new optional prop on `TravelMap`, a new `currentTime` filter branch in `useTravelFilter`, and map/table/charts all driven by `filteredTravels`. |
| `backend` | `timeWindow` derivation in `timeService.js`, attached in `enrichTravels`, documented in the API reference. |
| `database` | None. |

## 🛠️ Implementation Details

- **Logic**: travel timestamps are "baked" Argentina wall-clock digits inside ISO strings (see `CLAUDE.md`). The backend reads them with ISO/UTC getters and returns `timeWindow: { startMinutes, endMinutes, spanMinutes, wrapsMidnight }`; the frontend only reads the current minute from `getArgentineCurrentTime()` with UTC getters and compares it to that window. A travel is active when its offset from `startMinutes` to now is between `0` and `spanMinutes` (inclusive). An overnight window (`22:00`→`02:00`) adds a day to now until midnight is crossed; a zero-length window matches only its exact minute.
- **Interpolation**: `fraction = clamp01(offset / spanMinutes)` maps the elapsed share of the wall-clock window onto the travel's polyline. The route is `origin → sorted crosses → destination` via `getTravelLegs`; leg time is proportional to leg length, exactly like the animated timeline. `spanMinutes === 0` places the point at the origin. Multiple crosses are sorted by projection onto the origin→destination axis because the backend does not guarantee their order; a single cross is used as stored.
- **Data Models**: `TimeWindow` is shared in `src/types/travel.d.ts` and required on `Travel`. The map consumes `TravelMapPosition[]` (`{ travel, position: Center }`) via the optional `currentTimePositions` prop. No new API endpoints; the existing `GET /api/travels` response gains the enriched field.
- **Snapshot timing**: the minute is captured on button click via `getCurrentTimeMinutes()` (not during render), avoiding server/client hydration drift. `useTravelFilter` stores it as `currentTimeMinutes` and sets `appliedFilter` to the same `HH:MM`; toggling the button or the `Remove Filter: HH:MM` chip clears it, and clicking again re-reads the clock.
- **Map and table behavior**: while the filter is active, `TravelMap` receives `filteredTravels`, so `useViewPoint`/`ChangeMapView` frame that subset. The global average/record circles are suppressed because they describe the whole date range. `TravelTable` receives the same array, so its rows match the points on the map; `useTravelStats` recomputes the footer totals for those rows. The charts and summary consume `filteredTravels`, so they update with the clock filter just like with any other filter. The pulse keyframes are injected for both animated and current-time modes.
- **i18n**: only `TravelMap.noTravelsAtCurrentTime` was added to both locales; the points themselves show no popup or tooltip on click.

## ✅ Verification Plan

How will we know it works?

- [x] Unit Tests: `backend/test/timeService.test.js` covers window derivation for same-day, minute-precision, zero-length and overnight windows; `backend/test/travelService.test.js` checks `enrichTravels` exposes `timeWindow`.
- [x] Unit Tests: `frontend-v2/tests/utils/travelCurrentTime.test.ts` covers comparison against the backend-provided window, inclusive boundaries, interpolation at start/middle/end, clamping, cross-following interpolation, and current-minute extraction; `frontend-v2/tests/utils/travelWaypoints.test.ts` covers cross ordering, duplicate-waypoint dropping and the degenerate-route placeholder leg; `frontend-v2/tests/hooks/useTravelFilter.test.ts` covers the `currentTime` branch, the `HH:MM` filter name, clearing via `onFilter()` and replacement by another filter.
- [x] `npm run lint`, `npm test` and `npm run build` pass in `frontend-v2`; `npm test` passes in `backend`.
- [ ] Manual Check: on `/travels`, click the clock button below the play button; a `Remove Filter: 11:52`-style chip should appear, the map should show only travels active at the current Argentina time (each with a point along its route, through crosses when present), and the table and stats charts should list exactly those same travels. Clicking a point must not open any popup. Toggling play should animate that same filtered subset, and removing the chip (or clicking the clock again) should restore the previous map, table rows and charts.

## 📝 Notes & Risks

- `timeWindow` is backend-owned so clients do not duplicate the Argentina wall-clock convention; if the day-ignoring rule changes, it changes in one place.
- The points are intentionally non-informative: no popup, tooltip or click handler was added.
- The snapshot is intentionally a point-in-time read, not a live ticking clock; users refresh by toggling.
- The clock is a regular `useTravelFilter` filter (not parallel state), so the map, table, charts and summary all consume the same `filteredTravels`. Like other filters, it replaces the previously applied one; applying a chart/day/hour filter or clicking `Remove Filter: HH:MM` clears the clock state.
- If no travel is active at the current minute, the map placeholder shows the dedicated "no travels in progress" message instead of the general empty message.
- Interpolation follows straight legs between waypoints; it is a simulation, not GPS data. It now uses the same `getTravelLegs` helper as the animated timeline, so both visualizations agree on cross ordering and leg weighting.

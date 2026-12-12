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
| `src/components/map/CurrentTimeMarkers.tsx` | Renders one navigation arrow per interpolated position inside `TravelMap`, rotated to the heading of the leg the travel is traversing, with no popup on click. |
| `src/components/map/icons.ts` | `currentTimeArrow(heading, modeOfTransport)` builds a rotated SVG arrow `divIcon`, coloured from the shared chart palette, replacing the former pulsing orange dot. |
| `src/utils/travelDirection.ts` | Derives the arrow heading from the current map position and the travel's shared waypoint legs. |
| `src/hooks/useCurrentTimeTicker.ts` | Ticks a fractional current time once a second while the clock filter is active, so arrows move smoothly between minute boundaries. |
| `src/components/map/TravelMap.tsx` | Accepts optional `currentTimePositions`, swaps the static-map children and the empty-state message, injects the pulse keyframes. |
| `src/components/pages/TravelsPageClient.tsx` | Calls `onFilter({ type: "currentTime", value })` on click, derives map positions from the ticking fractional `liveMinutes`, and re-applies the filter whenever the minute changes; the same `filteredTravels` feed `TravelMap`, `TravelTable` and the stats charts. |
| `src/types/map.d.ts` | `TravelMapPosition` and `TravelLeg` shared shapes. |
| `tests/utils/travelDirection.test.ts` | Covers heading math (north/east/south-west) and arrow orientation along multi-leg routes. |
| `src/utils/transportModeColor.ts` | Shared mode→chart-colour mapping, now used by both the circular stats and the map arrows. |
| `tests/utils/transportModeColor.test.ts` | Covers the shared mode→colour slots. |
| `tests/hooks/useCurrentTimeTicker.test.ts` | Covers tick start/stop and fractional clock updates. |
| `messages/en.json`, `messages/es.json` | Empty-state copy only. |

Statistics-service: unchanged.

### Component Changes

| Component | Description of Changes |
| :--- | :--- |
| `frontend` | New button, time-window consumers, map markers layer, one new optional prop on `TravelMap`, a new `currentTime` filter branch in `useTravelFilter`, and map/table/charts all driven by `filteredTravels`. |
| `backend` | `timeWindow` derivation in `timeService.js`, attached in `enrichTravels`, documented in the API reference. |
| `database` | None. |

## 🛠️ Implementation Details

- **Logic**: travel timestamps are "baked" Argentina wall-clock digits inside ISO strings (see `CLAUDE.md`). The backend reads them with ISO/UTC getters and returns `timeWindow: { startMinutes, endMinutes, spanMinutes, wrapsMidnight }`; the frontend reads the current fractional minute from `getArgentineCurrentTime()` with UTC getters and compares it to that window. `endMinutes` is a minute bucket, so a travel ending at `22:54` stays active until `22:54:59.999` and drops at `22:55:00`: the offset from `startMinutes` must be `>= 0` and `< spanMinutes + 1`. An overnight window (`22:00`→`02:00`) picks the occurrence of now inside that extended window (falling back to the next day), so the final minute after midnight behaves the same; a zero-length window matches that whole minute.
- **Interpolation**: `fraction = clamp01(offset / spanMinutes)` maps the elapsed share of the wall-clock window onto the travel's polyline. The route is `origin → sorted crosses → destination` via `getTravelLegs`; leg time is proportional to leg length, exactly like the animated timeline. `spanMinutes === 0` places the point at the origin. Multiple crosses are sorted by projection onto the origin→destination axis because the backend does not guarantee their order; a single cross is used as stored.
- **Data Models**: `TimeWindow` is shared in `src/types/travel.d.ts` and required on `Travel`. The map consumes `TravelMapPosition[]` (`{ travel, position: Center }`) via the optional `currentTimePositions` prop. No new API endpoints; the existing `GET /api/travels` response gains the enriched field.
- **Live timing**: the clock is first read on button click via `getCurrentTimeFractionalMinutes()` (not during render), avoiding server/client hydration drift. `useTravelFilter` stores that value as `currentTimeMinutes` and sets `appliedFilter` to its floored `HH:MM`. While active, `useCurrentTimeTicker` refreshes a fractional `liveMinutes` every second; arrows are interpolated from it, so they move smoothly, and `TravelsPageClient` re-applies the `currentTime` filter only when the floored minute changes (so the chip, table and charts stay in sync without re-filtering on every tick). Toggling the button or the `Remove Filter: HH:MM` chip clears it; clicking again re-reads the clock.
- **Map and table behavior**: while the filter is active, `TravelMap` receives `filteredTravels`, so `useViewPoint`/`ChangeMapView` frame that subset. The global average/record circles are suppressed because they describe the whole date range. `TravelTable` receives the same array, so its rows match the arrows on the map; `useTravelStats` recomputes the footer totals for those rows. The charts and summary consume `filteredTravels`, so they update with the clock filter just like with any other filter. The pulse keyframes are only injected for the animated-timeline mode; current-time markers are static arrows.
- **i18n**: only `TravelMap.noTravelsAtCurrentTime` was added to both locales; the arrows themselves show no popup or tooltip on click.

- **Navigation arrows**: each marker is a 40×40 SVG arrow with a white outline, rotated by `atan2(dLng, dLat)` (clockwise from north, matching Leaflet's CSS rotation), drawn with `zIndexOffset: 1000` so it stays above other markers. Its fill comes from `getTransportModeColor(travel.modeOfTransport)` — the same `var(--chart-N)` mapping used by the circular stats (`car` → 5, `bus` → 3, `walking` → 2, etc.), so it follows the light/dark theme. `getHeadingForPosition` picks the nearest leg of `getTravelLegs(travel)` to the interpolated position, preferring the incoming leg at a shared waypoint, so the arrow matches the direction the travel is heading at that point.
- **Location markers**: `StaticMap` already suppresses location markers (and the average marker) whenever `isFiltered` is set; `TravelMap` passes `true` while `currentTimePositions` exist, so the arrows are never obscured by location pins. The unfiltered map keeps its normal location markers.

## ✅ Verification Plan

How will we know it works?

- [x] Unit Tests: `backend/test/timeService.test.js` covers window derivation for same-day, minute-precision, zero-length and overnight windows; `backend/test/travelService.test.js` checks `enrichTravels` exposes `timeWindow`.
- [x] Unit Tests: `frontend-v2/tests/utils/travelCurrentTime.test.ts` covers comparison against the backend-provided window, the inclusive end-minute bucket (including after midnight and zero-length windows), interpolation at start/middle/end, clamping, cross-following interpolation, and current-minute extraction; `frontend-v2/tests/utils/travelWaypoints.test.ts` covers cross ordering, duplicate-waypoint dropping and the degenerate-route placeholder leg; `frontend-v2/tests/hooks/useTravelFilter.test.ts` covers the `currentTime` branch, the `HH:MM` filter name, clearing via `onFilter()` and replacement by another filter.
- [x] `npm run lint`, `npm test` and `npm run build` pass in `frontend-v2`; `npm test` passes in `backend`.
- [ ] Manual Check: on `/travels`, click the clock button below the play button; a `Remove Filter: 11:52`-style chip should appear, the map should show only travels active at the current Argentina time (each with a navigation arrow coloured by transport mode, along its route, through crosses when present, pointing in the travel's direction). Leave it open for a couple of minutes: arrows should move continuously and the chip/table should update when the minute rolls over. Clicking an arrow must not open any popup. Toggling play should animate that same filtered subset, and removing the chip (or clicking the clock again) should restore the previous map, table rows and charts.

## 📝 Notes & Risks

- `timeWindow` is backend-owned so clients do not duplicate the Argentina wall-clock convention; if the day-ignoring rule changes, it changes in one place.
- The arrows are intentionally non-informative: no popup, tooltip or click handler was added.
- The clock is live while active: markers interpolate every second using seconds within the minute, but the minute-precision `timeWindow` from the backend still drives which travels are included. The end minute is inclusive, so the arrow sits statically at the destination from `22:54:00` through `22:54:59` and disappears at `22:55:00`.
- The clock is a regular `useTravelFilter` filter (not parallel state), so the map, table, charts and summary all consume the same `filteredTravels`. Like other filters, it replaces the previously applied one; applying a chart/day/hour filter or clicking `Remove Filter: HH:MM` clears the clock state.
- If no travel is active at the current minute, the map placeholder shows the dedicated "no travels in progress" message instead of the general empty message.
- Interpolation follows straight legs between waypoints; it is a simulation, not GPS data. It now uses the same `getTravelLegs` helper as the animated timeline, so both visualizations agree on cross ordering and leg weighting. The arrow uses that same leg list to determine its heading.

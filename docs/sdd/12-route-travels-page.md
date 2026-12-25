# SDD: Route Travels Page

## 🎯 Objective

Make each entry of the dashboard's "Most frequent routes" clickable, so the user can see the travels behind its count (e.g. the 27 travels of `Home ↔ Work`).

A route is **bidirectional**: that count is 14 travels one way and 13 the other. No current page or API call returns both directions together.

## 🏗️ Proposed Architecture

A dedicated page, `/travels/between/[locationAId]/[locationBId]`, sibling of `/travels/from/[locationId]` and `/travels/to/[locationId]`. The dashboard links to it with its own date range:

```
/travels/between/<idA>/<idB>?dateFrom=2026-02-01&dateTo=2026-12-24
```

### Component Changes

| Component | Description of Changes |
| :--- | :--- |
| `statistics-service` | `topRoutes[]` gains `locationIds`; routes are grouped by location ID instead of name. |
| `backend` | `GET /api/travels` accepts `locBetween=<idA>,<idB>`, matching both directions. |
| `frontend-v2` | New page with summary, direction filter, speed-by-hour chart and table. `FrequentRoutes` entries become links. |
| `database` | None. |

### Alternatives considered

| Alternative | Why not |
| :--- | :--- |
| Filter on `/travels` | Loads the whole range (346 travels to show 27). Its filters are not in the URL and reset when travels reload, and changing the date range rewrites the query string, dropping the route. |
| Modal on the dashboard | Cannot be shared or bookmarked, and is cramped on mobile. |
| Link by location name | Breaks when a location is renamed, and names are not guaranteed to be unique. |

## 🛠️ Implementation Details

### 1. `statistics-service`

- `TopRouteDTO` adds `List<String> locationIds`: two hex IDs, **in the same order as the names in `route`**. The change is additive.
- `DashboardService` groups by the sorted pair of location IDs. Ties are still broken by route name, so `topRoutes` and `home` stay deterministic.
- `RouteService` compares whole endpoint names instead of using `route.contains(name)`, and swaps `locationIds` together with the names when it puts `home` first. This also fixes a latent bug: with `home = "Park"`, the route `Park North ↔ X` would be relabeled `Park ↔ Park North`.

### 2. `backend`

- `locBetween` matches `(origin A, destination B)` or `(origin B, destination A)`. Existing date, user and mode filters still apply, and `stats` covers the same subset.
- **The condition must go inside `$and`.** For guests, `useCorrectUser` already returns a top-level `$or`; spreading a second `$or` would overwrite it and return other users' travels.
- Respond 400 if `locBetween` is not exactly two valid ObjectIds, or if it is combined with `locFrom`/`locTo`.
- Document the parameter in `backend/API_DOCUMENTATION.md`.

### 3. `frontend-v2`

- **Link**: `TravelDashboard` passes `currentFrom`/`currentTo` to `FrequentRoutes`, which builds the URL with `buildDateRangeSearch` and the i18n `Link`. If `locationIds` is missing, the entry stays plain text.
- **Page**: `page.tsx` plus `RouteViewerPageClient`, wrapped in `DateRangeProvider` like `LocationViewerPageClient`.
- **Data**: `TravelService.getAll` and `useTravels` accept `locBetween`. `useTravels` already takes five positional arguments, so convert them to an options object in the same change.
- **Direction filter and summary**: three selectable cards (both / outbound to B / return to A), each with count, average duration and average distance. Applied client-side and visible on mobile. Location A is the point of view for "outbound" and "return": the dashboard links with the user's `home` first whenever the route includes it.
- **Speed chart**: reuse `TravelLineStats` unchanged (desktop only, like the other charts). It follows the selected direction, and clicking an hour filters the table through `useTravelFilter`; changing the direction clears that filter.
- **Bar chart**: `RouteBarStats` shows the minutes travelled by hour and by weekday, with one color per weekday like the visits of a single place. `TravelBarStats` is not reused because it colors by place, and every travel of a route joins the same two. Two buttons switch between both charts; the speed chart is the default.
- **Table**: reuse `TravelTable`, read-only, with a new `routeViewer` source that behaves like `locationViewer`. Hide the CSV export there, because it exports the whole date range and ignores the route.
- **Date range in the URL**: `DateRangeSelector` only syncs on the exact path `/travels`; extend it to `/travels/between/*`. The app-wide `DateRangeProvider` ignores the URL on that path, so visiting a route does not change the dates of `/travels`.
- **Back arrow**: returns to the dashboard with the page's current range (`from`/`to`), or to its default range when it touches more than 11 months.
- **Types and i18n**: `TopRoute.locationIds?: [string, string]` in `travel.d.ts`; new keys in `messages/es.json` and `messages/en.json`.

### 4. Matching the dashboard count

Both screens must read the range as literal Argentina digits and assign a travel to the range where it starts:

- **Travel pages**: done in #161 (dates without a time zone are read literally, and only `startTime` is compared).
- **Dashboard default window**: whole Argentina days, in #162. Until it is merged, the window starts at the browser's local midnight in UTC (`03:00Z` in Argentina), so a travel in the first three hours of the range could be missing from the count.

## ✅ Verification Plan

- [x] `statistics-service` tests: grouping by ID in both directions, `locationIds` order after reordering around `home`, and location names contained in other names.
- [x] `backend` tests: both directions returned, invalid values rejected with 400, and **guest requests never return another user's travels**.
- [x] `frontend-v2` tests: `useTravels` with `locBetween`, direction filter and summary, and `FrequentRoutes` with and without `locationIds`.
- [x] E2E: clicking the first route on the dashboard opens a page whose total equals the count shown.
- [x] Manual check on desktop and mobile, in `en` and `es`: totals per direction, changing the date range, reloading, and opening a URL with an unknown location.

## 📝 Notes & Risks

- **Deploy order**: `statistics-service` and `backend` before `frontend-v2`. An older backend ignores `locBetween` and would return every travel in the range.
- **Out of scope**: editing or deleting from this page, duration-by-hour charts, travel counts in the speed chart tooltip, a map, and a page listing every route beyond the top 5.
- **Known duplicate**: `backend/services/routeService.js` has the same name-matching logic for `home`. It is left unchanged because it does not feed `topRoutes`.

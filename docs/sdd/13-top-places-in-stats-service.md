# SDD: Top places ranking in statistics-service

## 🎯 Objective
The dashboard receives its top 5 routes already ranked, but builds the top 7 places itself: it counts months, breaks ties, drops the home and slices. Moving that to the stats service leaves one owner for the rule and fixes how the home is excluded.

The frontend drops the zipcode whose displayed name equals the home. A zipcode can have several locations and is displayed with the most visited one, so the home would stay in the ranking if it were not that one. The service knows the location of the home, so it can exclude its zipcode.

## 🏗️ Proposed Architecture
| Component | Description of Changes |
| :--- | :--- |
| `statistics-service` | New `TopPlacesService` ranks the places from the monthly stats. `GET /api/v2/stats/dashboard` returns the ranking and the weight of both rankings. |
| `frontend` | `TopPlacesByMonths` and `FrequentRoutes` render what they receive. The ranking and weight helpers are removed. |
| `backend` | None. |

## 🛠️ Implementation Details
- **Ranking**: distinct months, then km of all months, then zipcode, so the result never depends on the order of the data. The limit of 7 applies last. Zipcodes that are `null` are skipped.
- **Home**: resolved from the location ID of the most frequent route that has it, not from its name.
- **New response fields**:
  - `topPlaces: [{ zipcode, name, id, monthKeys, kmByMonth }]`
  - `topRoutesWeight`: percentage of all travels made on the top routes, `null` without travels.
  - `topPlacesWeight`: percentage of the total km that arrives at the top places, `null` with 0 km.
- **Removed response field**: `monthlyStats[].kmByZipcode`. Only the ranking used it, and `topPlaces[].kmByMonth` carries the km that are shown.
- **Still in the frontend**: cell opacity and the comparison in percentage points, which are presentation.

## ✅ Verification Plan
- [x] Unit tests: order, tie-breaks, limit, home sharing its zipcode with a more visited place, weights without travels or km.
- [x] Manual check: same ranking and weights as the frontend calculation for several ranges and users.

## 📝 Notes & Risks
- **Deploy order**: both go together. With an older service the frontend hides the places card and the weights.

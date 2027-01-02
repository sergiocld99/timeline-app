# CHANGELOG

## v0.19.0
- COD19-004: Share the carousel with the places ticker (#186) [424]
- COD19-006: Contain render errors instead of losing the page (#191) [245]
- COD19-008: Show the weight of the top routes and places (#193) [238]
- COD19-011: Rank the top places in the stats service (#194) [1174]

## v0.18.0 (2026-12-30)
- COD18-001: Work on release branches instead of main (#171) [156]
- COD18-010: Migrate charts to Recharts 3 (#157) [1005]
- COD18-011: Add a week mode toggle to the date range selector (#175) [189]
- COD18-012: Open the travels of a frequent route from the dashboard (#164) [1231]
- COD18-013: Add a bar chart by hour and weekday to the route page (#167) [132]
- COD18-015: Simplify the crosses page to manage only the catalog (#179) [554]
- COD18-021: Show the highlights in a vertical carousel (#180) [750]

## v0.17.0 (2026-12-25)
- COD17-002: Add sort selector to travels table (#146) [221]
- COD17-003: Reject duplicate crosses in backend create and update (#148) [173]
- COD17-004: Add edit crosses option to travel actions dropdown (#150) [197]
- COD17-007: Show a load error with retry instead of the empty message in travels (#154) [320]
- COD17-008: Bump Node.js from 22 to 24 (#156) [140]
- COD17-010: Assign travels and visits to their literal Argentina day (#161) [267]
- COD17-016: Use whole Argentina days and a shared 11-month limit in the dashboard (#162) [834]
- COD17-020: Use whole days in the date range selector (#169) [530]

## v0.16.0 (2026-12-14)
- COD16-005: Add bus lines explorer with opt-in by-line stats (#140) [584]
- COD16-012: Add monthly places page and endpoint (#136) [1266]
- COD16-026: Add live current-time map with navigation arrows (#144) [1476]

## v0.15.0 (2026-10-11)
- COD15-009: Reorganize component folders into typed structure (#126) [928]
- COD15-012: Delete cross with a travels-blocking guard and localized errors (#127) [365]
- COD15-035: Refresh lockfiles and add E2E gate to changelog-cod skill (#129) [2399]
- COD15-039: Clean install (#137) [1324]

## v0.14.0 (2026-09-23)
- COD14-023: Travels table pagination (header/footer paginator, tooltips, collapsed handling) + Vitest setup (#118) [2320]
- COD14-029: Migrate tooling to Node 22 with vitest@5 and @types/node@^22 (#122) [616]
- COD14-033: Arbitrary date range dashboard via from/to params with range picker (#123) [472]

## v0.13.0 (2026-09-13)
- COD13-002: predict endTime on Creator + limit/skipStats params on GET /travels (#96) [284]
- COD13-003: Filter nearby centers by user's recent travels (#107) [125]
- COD13-013: Animated travel timeline with crosses and synced camera (#108) [1037]
- COD13-015: Bump sharp to 0.35.4 in /frontend-v2 (#116) [234]

## v0.12.0 (2026-08-17)
- COD12-004: Extract shared TestFixtures for statistics-service (#102) [463]
- COD12-043: Fe clean install + Summary Header for Travels (#105) [4317]

## v0.11.0 (2026-08-01)
- COD11-003: Location names on zipcode stats + click-to-filter on from/to pages + go-to-date action (#95) [344]
- COD11-010: Top places by months heatmap on dashboard + empty stats handling (#97) [717]
- COD11-019: Migrate dashboard stats to statistics-service (#100) [919]

## v0.10.0 (2026-07-24)
- COD10-001: Add offset as dashboard query param (#74) [120]
- COD10-005: Add Travel Modals for Notes and Details (#77) [500]
- COD10-006: Populate origin and destination in records + new circle in map (#80) [202]
- COD10-007: Support query params for date range in travels (#82) [179]
- COD10-008: Add VIP styles to Travels Page when applies (#83) [103]
- COD10-009: Add purge button to date range selector (#84) [114]
- COD10-013: Add location filter and weekday-colored hourly chart to Visits bar stats (#89) [424]
- COD10-016: Add mode filter on pie stats and calendar view for Travels (#91) [399]
- COD10-017: Autocomplete travel destination from origin + time-of-day history (#92) [114]
- COD10-040: Category cards + generic subdivision registry (CABA barrios) on Locations (#93) [2367]

## v0.9.0 (2026-05-31)
- COD9-003: Add Partido for Locations with B-Prefix zipcodes (#57) [388]
- COD9-004: Select Crosses in Travel Creator (#59) [140]
- COD9-012: Optimize Travel Dashboard analytics and modularize components (#60) [1236]
  - **Backend**: New `statsOnly` query parameter to reduce payload size.
  - **Frontend**: Modular Dashboard refactor; Year-over-Year Comparison chart; new `useDashQuery` hook.
- COD9-013: Remove totalPrice and averagePrice from Travel Stats (#60) [120]
- COD9-015: Show all zipcodes in ticker (#60) [229]
- COD9-016: Places highlighting by active zipcode on ticker (#62) [61]
- COD9-017: Collapse Travel Table Content (#65) [109]
- COD9-018: Refactor Schedule and Actions columns (#68) [203]

### Internationalization
- COD9-046: Implement i18n support for Dashboard and Travels pages (#64) [4693]
- COD9-066: Implement i18n support for rest of the pages (#67) [2264]

## v0.8.0 (2026-04-17)
- COD8-001: Add Purple Weight for Travels with Crosses (#39) [23]
- COD8-010: Add Travel and Visit Date Edition & Refactor travel.d.ts (#38) [1054]
- COD8-011: Backend - Calculate home and reorder route keys (#42) [26]
- COD8-012: Add Mixed as new mode of transport (#49) [18]
- COD8-013: Refactor buildChartConfig to dynamically label 'others' category (#51) [11] [IA: 4]
- COD8-014: Bump up Axios to 1.15.0 (#51) [192]
- COD8-021: New Java Map Service and Show Milestones (#52) [758]

## v0.7.0 (2026-03-20)
- COD7-001: Provide Visit Hour Parts from Backend to enable filtering (#26) [105]
- COD7-002: Add Search to Locations Page (#27) [64]
- COD7-003: Add Collision Control on Travel Creation (#29) [101]
- COD7-004: Allow bus line for bus type travels (#30) [101]
- COD7-008: Migrate Zoom y Map Center to Statistics Backend (#28) [469]
- COD7-012: Locations Responsive Page (#33) [664]
- COD7-013: Date Range Selector Validation (#34) [81]
- COD7-014: Zipcode quick filters and empty table fix (#35) [126]
- COD7-015: Show Unique Routes in Travel Footer (#36) [101]
- COD7-018: Home Dashboard & Clean Unused Hour Bars (#37) [349]

## v0.6.0 (2026-02-22)
- COD6-001: Pick Map to fill coordinates on create location + delete btn (#17) [148]
- COD6-002: Give Access from Other Devices in same network (#18) [125]
- COD6-003: New changelog + PR template (#20) [90]
- COD6-006: Responsive Visits + Hide Map/Stats on Mobile (#19) [366]
- COD6-012: Apply Filters by Hour and Weekday (#21) [628]
- COD6-016: Add TanStack Query for Locations and Crosses (#22) [456]
- COD6-017: Add Changelog & Milestone Compliance Workflow (#25)
- COD6-018: Reload Known Centers on Apply Filtering (#24) [317]

## v0.5.0 (2026-02-10)
- COD5-005: Migrate Hour Parts to backend + New Line Stats (#13) [537]
- COD5-006: Responsive Crosses UI (#14) [344]
- COD5-007: bump axios 1.13.5 (#15) [134]
- COD5-008: backend delete status from 200 to 204 (#16) [90]

## v0.4.0 (2026-02-08)
- COD4-032: Quarkus microservice for stats recalculations (#7) [3292]
- COD4-040: combine travel pages (#8) [802]
- COD4-052: major bump up to next 16 (#9) [1327]
- COD4-060: make header and creator responsive (#11) [1025]
- COD4-064: update pie stats with filtered zipcode (#12) [417]

## v0.3.0 (2026-01-16)
- COD3-204: E2E testing + travel management improvements (#6) [20482]
  - **Backend**: New `/find-last` and zipcode search endpoints; business logic validations; visit update events; API documentation.
  - **Frontend**: Travel distance autocomplete; "Same day" travel support; `useTravelCreator` hook; Refactored table components & common Selector; Stats logic moved to backend; Work-travel awareness (>60 days).
  - **General**: New Playwright E2E test suite; Docker build optimizations; Strict ESLint rules for import order and types; Coordinate and date utility fixes.

## v0.2.0 (2026-01-02)
- COD2-036: Add guest and multi-user management for travels and visits (#3) [3604]

- COD2-048: Travels Map, Filter by Location and Date Navigation (#4) [1680]
  - **Map**: Initial Leaflet integration with typed markers and auto-zoom based on distance.
  - **Navigation**: Added "Previous/Next week" buttons and quick date jumps (week/month) to the range selector.
  - **Interactivity**: Bar chart filtering (click to filter travels); custom generic Button and RemoveButton components.
  - **Logic**: Validations for travel duration (<24h); PR template addition; layout adjustments for travel creation.

- COD2-086: Location and Travel Edition (#5) [4373]
  - **Edition**: Full support for editing location coordinates and updating travel origins/destinations within the same zipcode.
  - **Sync**: Automated visit location updates when a related travel's origin changes.
  - **Features**: New "Arrivals" and "Departures" views for locations; advanced travel search by zipcode with speed/duration metrics.
  - **Performance**: SSR improvements by separating Client and Server components in the Header; optimized hooks by minimizing `use client` usage.

## v0.1.0 (2025-08-24)
- COD1-103: Core Foundation: Locations, Travels, Visits (#1) [10359]
  - **Core**: Initial setup with Node.js/Express backend and React/Vite frontend.
  - **Database**: MongoDB integration with schemas for Locations, Travels, and Visits.
  - **Backend**: REST API with controllers and services; visit calculation and weight logic.
  - **Frontend**: TypeScript migration; dedicated forms and tables for all models; service-based communication.
  - **Infrastructure**: Docker & Docker Compose setup for localized development.

- COD1-114: Travel Action Buttons & Toast Notifications (#2) [1418]
  - **Backend**: Middleware for visit persistence; new update and delete endpoints.
  - **UI/UX**: Replaced alerts with a modern toast system; added transport mode emojis to the table.
  - **Components**: Refactored table logic and date range selectors into dedicated reusable components.
  - **Features**: Added date range filtering for travels/visits and delete actions for travels.
  - **Fixes**: Corrected 00:00h date handling in travel forms.

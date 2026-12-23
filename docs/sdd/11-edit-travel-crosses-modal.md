# SDD: Edit Travel Crosses Modal

## 🎯 Objective

Allow editing a travel's `crosses` directly from an "Edit crosses" option in the travel actions dropdown on the Travels page (desktop table), instead of having to switch to the Crosses page to add/remove crosses on a travel. The backend already supports `PUT /api/travels/:id` with `crosses` and rejects duplicates with `400 travel_duplicate_crosses` (PR #148); this feature wires the existing UI pieces to that contract.

## 🏗️ Proposed Architecture

### Component Changes

| Component | Description of Changes |
| :--- | :--- |
| `frontend` | `TravelActionDropdown` gains an optional `onEditCrosses` item. `TravelTableContent` mounts a new `CrossesModal`, which uses `AutocompleteCrosses`, `useCrosses()` and `CrossSection` for a live enriched preview. `DetailsModal` stays read-only. `getApiErrorMessage` keys become namespace-qualified so any caller can translate backend error codes regardless of its `useTranslations` scope. |
| `backend` | Unchanged (`PUT /api/travels/:id` already validates, deduplicates by rejection and normalizes `crosses`). |
| `database` | None. |

## 🛠️ Implementation Details

- **Logic**: `CrossesModal` receives the selected `travel`, `onClose` and `onUpdate`. It is mounted only while open, so `selectedIds` is initialized from the travel's crosses via `useState` (no `useEffect`). Saving closes without a request when `selectedIds` is unchanged; otherwise it calls `onUpdate(travel._id, { crosses: selectedIds })` and closes on success. On error it stays open. An empty selection sends `crosses: []`, which clears the travel's crosses.
- **Populated crosses vs IDs**: `GET /api/travels` populates `origin destination crosses`, but `PUT /api/travels/:id` responds with `crosses` as raw ID strings and `useTravels.updateTravel` triggers an unawaited `refetch()`. Therefore the PUT response is never used for display: the modal closes on save, the table updates from the refetch, and the preview resolves selected IDs against `useCrosses()`.
- **Data Models**: no backend or shared domain type changes needed; `AutocompleteCrosses` already works with `string[]` of cross IDs and `CrossSection` already consumes `Cross[]`.
- **API Endpoints**: `PUT /api/travels/:id` with `{ crosses: string[] }`; errors are surfaced through `getApiErrorMessage` (localized `travel_duplicate_crosses` / `cross_has_associated_*` codes, falling back to the backend message).
- **i18n**: `API_ERROR_MESSAGE_KEYS` uses fully-qualified keys (`Crosses.messages.*`) and callers pass root `useTranslations()`. New keys: `Actions.editCrosses` (menu item and modal title) and `Travels.messages.crossesUpdate*` toasts, in `messages/es.json` and `messages/en.json`.
- **Scope**: desktop only, matching the current modals placement in `TravelTableContent`; `TravelListContent` (mobile) is unchanged.

## ✅ Verification Plan

- [ ] Unit Tests: `CrossesModal` (initial state from travel, saving, no-op save, saving `[]`, cancel, localized `travel_duplicate_crosses` error) and updated `apiError` / `CrossesPageClient` expectations for qualified keys.
- [ ] `npm run lint` and `npm test` (frontend suite via the Docker image's `node_modules`).
- [ ] Manual Check: `docker compose up --build -d`, open `/es/travels`, open a travel's actions menu, click "Edit crosses", add/remove crosses, save, and confirm the enriched Km/time preview and table highlighting update; force a duplicate-cross 400 to confirm the localized error toast.

## 📝 Notes & Risks

- Backend remains the single source of truth for duplicate validation; `AutocompleteCrosses` toggles IDs so normal interaction cannot produce duplicates, but stale client data still gets a clear localized error.
- `CrossSection` returns `null` for an empty crosses array; `DetailsModal` hides the whole section in that case, as before.

# API Documentation

Esta documentación describe todos los endpoints disponibles en el backend, incluyendo sus query parameters y request bodies aceptados.

## Base URL
Todos los endpoints están bajo el prefijo `/api`

---

## Índice

### [Travels](#travels-apitravels)
- [GET /api/travels](#get-apitravels) - Obtener viajes con filtros
- [POST /api/travels/v2](#post-apitravelsv2) - Obtener viajes (POST)
- [GET /api/travels/graph](#get-apitravelsgraph) - Grafo de conexiones
- [GET /api/travels/export/csv](#get-apitravelsexportcsv) - Exportar CSV
- [GET /api/travels/find](#get-apitravelsfind) - Buscar viajes entre CPs
- [GET /api/travels/find-last](#get-apitravelsfind-last) - Último viaje entre ubicaciones
- [GET /api/travels/suggest-destination](#get-apitravelssuggest-destination) - Sugerir destino por origen + hora
- [POST /api/travels/find-any](#post-apitravelsfind-any) - Buscar viajes a múltiples CPs
- [POST /api/travels](#post-apitravels) - Crear viaje
- [PUT /api/travels/:id](#put-apitravelsid) - Actualizar viaje
- [DELETE /api/travels/:id](#delete-apitravelsid) - Eliminar viaje

### [Locations](#locations-apilocations)
- [GET /api/locations](#get-apilocations) - Obtener ubicaciones
- [POST /api/locations](#post-apilocations) - Crear ubicación
- [PUT /api/locations/:id](#put-apilocationsid) - Actualizar ubicación
- [DELETE /api/locations/:id](#delete-apilocationsid) - Eliminar ubicación

### [Visits](#visits-apivisits)
- [GET /api/visits](#get-apivisits) - Obtener visitas
- [GET /api/visits/calculate/:date](#get-apivisitscalculatedate) - Calcular visitas
- [POST /api/visits](#post-apivisits) - Crear visita
- [PUT /api/visits/:id](#put-apivisitsid) - Actualizar visita
- [DELETE /api/visits/:id](#delete-apivisitsid) - Eliminar visita

### [Stats](#stats-apistats)
- [GET /api/stats/visits](#get-apistatsvisits) - Ubicaciones más visitadas
- [GET /api/stats/travels/by-mode](#get-apistatstravelsby-mode) - Estadísticas por modo de transporte

### [Crosses](#crosses-apicrosses)
- [GET /api/crosses](#get-apicrosses) - Obtener cruces
- [POST /api/crosses](#post-apicrosses) - Crear cruce
- [PUT /api/crosses/:id](#put-apicrossesid) - Actualizar cruce
- [DELETE /api/crosses/:id](#delete-apicrossesid) - Eliminar cruce

### [Known Centers](#known-centers-apiknown-centers)
- [GET /api/known-centers](#get-apiknown-centers) - Centros cercanos

### [Users](#users-apiusers)
- [GET /api/users](#get-apiusers) - Obtener usuarios
- [GET /api/users/:userId](#get-apiusersuserid) - Obtener usuario por ID
- [GET /api/users/check-guest-data](#get-apiuserscheck-guest-data) - Verificar datos de invitado
- [POST /api/users](#post-apiusers) - Crear usuario
- [POST /api/users/:userId/migrate](#post-apiusersuseridmigrate) - Migrar datos de invitado
- [PUT /api/users/:userId](#put-apiusersuserid) - Actualizar usuario
- [DELETE /api/users/:userId](#delete-apiusersuserid) - Eliminar usuario

### [Export](#export-apiexport)
- [GET /api/export/quarters](#get-apiexportquarters) - Trimestres disponibles para sincronizar
- [GET /api/export/travels](#get-apiexporttravels) - Export de un trimestre (travels + visits)

---

## Travels (`/api/travels`)

### GET `/api/travels`
Obtiene todos los viajes con filtros opcionales.

**Query Parameters:**
- `dateFrom`, `dateTo` (string, opcional): Rango de fechas ISO. Por defecto: últimos 30 días
- `userId` (string, opcional): ID del usuario (null = guest data)
- `locFrom`, `locTo` (string, opcional): IDs de ubicaciones origen/destino
- `locBetween` (string, opcional): Dos IDs de ubicaciones separados por coma (`<idA>,<idB>`). Devuelve los viajes entre ambas en los dos sentidos. Responde 400 si no son dos IDs válidos o si se combina con `locFrom`/`locTo`.
- `modeOfTransport` (string, opcional): Filtra por medio de transporte (ej. `bus`). El filtro se aplica antes de calcular `stats`, por lo que ambos nodes reflejan el mismo subconjunto.
- `includeByLine` (boolean, opcional): Si es `true`, agrega `stats.byLine` con el ranking de líneas de colectivo. Por defecto no se calcula ni se devuelve, para no afectar a los demás consumidores.
- `sortingField` (string, opcional): Campo para ordenar. Por defecto: `duration`
- `statsOnly` (boolean, opcional): Si es `true`, la respuesta omitirá la lista completa de viajes (`travels`) y devolverá únicamente el objeto `stats`. Ideal para optimizar el dashboard. No evita el cálculo de `stats`, solo el payload de `travels`.
- `skipStats` (boolean, opcional): Si es `true`, la respuesta omitirá `stats` y devolverá únicamente `travels`. A diferencia de `statsOnly`, esto sí evita el cálculo (`calculateTravelStats` no se ejecuta).
- `limit` (number, opcional): Recorta la cantidad de viajes devueltos en `travels` (los primeros N según `sortingField`/orden de fecha desc). No afecta `stats`, que siempre se calcula sobre el rango completo salvo que `skipStats=true`.

**Response:** `{ travels: [...], stats: {...} }` (Si `statsOnly=true`, el nodo `travels` se omite). Cada travel enriquecido incluye `timeWindow: { startMinutes, endMinutes, spanMinutes, wrapsMidnight }`: la ventana de reloj (minutos desde medianoche, dígitos Argentina ya bakeados en el ISO) con el día ignorado, para que los clientes puedan compararla con la hora actual sin volver a derivarla. Cuando se usa `includeByLine=true`, `stats.byLine` contiene `{ line, count, totalKm, totalMinutes, averageSpeed }` por cada línea de colectivo con viajes en el rango (`averageSpeed` = `totalKm / (totalMinutes / 60)`, redondeado a 2 decimales y `0` si no hay duración), ordenada por cantidad de viajes, luego minutos totales y número de línea.

---

### POST `/api/travels/v2`
Mismo que GET `/api/travels` pero usando POST.

**Query Parameters:** Mismos que GET `/api/travels`

**Request Body:** `crossIds` (array, opcional) - IDs de cruces para filtrar

---

### GET `/api/travels/graph`
Construye un grafo de conexiones entre códigos postales.

**Query Parameters:** `dateFrom`, `dateTo`, `userId` (opcional)

**Response:** Objeto con pesos de conexiones entre zipcodes: `{ weights: { zipcode1: { zipcode2: { count, duration } } } }`

---

### GET `/api/travels/export/csv`
Exporta viajes a CSV.

**Query Parameters:** `dateFrom`, `dateTo`, `userId` (opcional)

**Response:** CSV con columnas: travelId, startTime, endTime, modeOfTransport, distanceKm, durationMinutes, price, origin/destination (name, zipcode)

---

### GET `/api/travels/find`
Busca viajes entre dos códigos postales.

**Query Parameters:**
- `originCP`, `destCP` (string, requerido): Códigos postales origen/destino
- `dateFrom`, `dateTo`, `userId` (opcional)

**Response:** `{ count, speed, sumKm, sumMin, travels: [...] }`

---

### GET `/api/travels/find-last`
Busca el último viaje entre dos ubicaciones (útil para autocompletar distancia).

**Query Parameters:**
- `origin`, `destination` (string, requerido): IDs de ubicaciones
- `userId` (opcional)

**Response:** Objeto del viaje más reciente o `null`

---

### GET `/api/travels/suggest-destination`
Sugiere un destino en base a viajes previos del usuario con el mismo origen y una hora del día similar (útil para autocompletar destino en el Creator). Solo considera viajes de los 200 días previos a `startTime`.

**Query Parameters:**
- `origin` (string, requerido): ID de ubicación
- `startTime` (string, requerido): fecha/hora objetivo (mismo formato que el campo `startTime` de un viaje)
- `userId` (opcional)

**Response:** `{ destination, count, durationMinutes }` o `null` si no hay al menos 2 viajes coincidentes dentro de una tolerancia de 15 minutos. `durationMinutes` es la mediana de la duración de esos viajes (o `null` si no se pudo calcular), y sirve para estimar el `endTime`

---

### POST `/api/travels/find-any`
Busca viajes hacia cualquier código postal de la lista.

**Query Parameters:** `dateFrom` (por defecto: 100 días antes), `dateTo`, `userId` (opcional)

**Request Body:** `zipcodes` (array, requerido)

**Response:** `{ count, travels: [...] }`

---

### POST `/api/travels`
Crea un nuevo viaje.

**Request Body:** `startTime`, `endTime`, `origin`, `destination`, `modeOfTransport`, `distance` (requeridos) | `price`, `userId` (opcional)

**Validaciones:** 
- Duración máxima 24 horas
- No se permiten colisiones: no puede existir otro viaje para el mismo usuario que se superponga con el rango [startTime, endTime].
- `crosses` no puede contener IDs duplicados (400 `BusinessRuleError`, `code: 'travel_duplicate_crosses'`, `params: { crossIds }`).

**Response:** Objeto del viaje creado (201)

---

### PUT `/api/travels/:id`
Actualiza un viaje existente.

**Request Body:** `startTime`, `endTime`, `origin`, `destination`, `modeOfTransport`, `distance`, `crosses`, `userId` (todos opcionales)

**Validaciones:** 
- Duración máxima 24 horas si se actualizan fechas
- `crosses` no puede contener IDs duplicados (400 `BusinessRuleError`, `code: 'travel_duplicate_crosses'`, `params: { crossIds }`).

**Response:** Viaje actualizado con datos enriquecidos

---

### DELETE `/api/travels/:id`
Elimina un viaje.

**Response:** 204 No Content

---

## Locations (`/api/locations`)

### GET `/api/locations`
Obtiene todas las ubicaciones ordenadas por zipcode y nombre.

---

### POST `/api/locations`
Crea una ubicación.

**Request Body:** `name`, `latitude`, `longitude`, `zipcode` (requeridos) | `notes` (opcional)

**Response:** Ubicación creada (201)

---

### PUT `/api/locations/:id`
Actualiza una ubicación.

**Request Body:** `name`, `latitude`, `longitude`, `zipcode`, `notes` (todos opcionales)

---

### DELETE `/api/locations/:id`
Elimina una ubicación.

**Response:** 204 No Content

---

## Visits (`/api/visits`)

### GET `/api/visits`
Obtiene visitas con pesos calculados.

**Query Parameters:** `dateFrom`, `dateTo`, `userId` (opcional)

**Response:** Array ordenado por `arrivalTime` descendente

---

### GET `/api/visits/calculate/:date`
Calcula visitas para una fecha basándose en viajes.

**URL Parameters:** `date` (requerido) - Fecha ISO (YYYY-MM-DD)

**Query Parameters:** `userId`, `persist` (opcional) - Si `persist=true`, guarda en BD

**Response:** `{ visits: [...], count, persisted? }`

---

### POST `/api/visits`
Crea una visita.

**Request Body:** `date`, `arrivalTime`, `departureTime`, `location` (requeridos) | `userId` (opcional)

**Nota:** `durationMinutes` se calcula automáticamente

---

### PUT `/api/visits/:id`
Actualiza una visita.

**Request Body:** `date`, `arrivalTime`, `departureTime`, `location`, `userId` (todos opcionales)

---

### DELETE `/api/visits/:id`
Elimina una visita.

**Response:** 204 No Content

---

## Stats (`/api/stats`)

### GET `/api/stats/visits`
Ubicaciones más visitadas ordenadas por tiempo total.

**Query Parameters:** `dateFrom` (por defecto: 30 días), `limit` (por defecto: 10), `userId` (opcional)

**Response:** `[{ location: {...}, totalMinutes, count }]`

---

### GET `/api/stats/travels/by-mode`
Estadísticas agrupadas por modo de transporte.

**Query Parameters:** `dateFrom`, `dateTo`, `userId` (opcional)

**Response:** `[{ modeOfTransport, totalMinutes, totalKm, count }]`

---

## Crosses (`/api/crosses`)

### GET `/api/crosses`
Obtiene todos los cruces ordenados por nombre.

---

### POST `/api/crosses`
Crea un cruce.

**Request Body:** `name`, `latitude`, `longitude` (requeridos)

---

### PUT `/api/crosses/:id`
Actualiza un cruce.

**Request Body:** `name`, `latitude`, `longitude` (opcionales)

---

### DELETE `/api/crosses/:id`
Elimina un cruce.

**Response:** 204 No Content

**Errores:**
- 400 si el cruce está referenciado por al menos un viaje (de cualquier usuario). `{ message, name: 'BusinessRuleError', code, params }`; el `code` + `params` permiten que el cliente localize el mensaje:
  - un solo viaje bloqueante → `code: 'cross_has_associated_travel'`, `params: { count: 1, date: 'YYYY-MM-DD' }` (la fecha es el día Argentina del `startTime`)
  - varios → `code: 'cross_has_associated_travels'`, `params: { count: N }`
- 404 si el cruce no existe

---

## Known Centers (`/api/known-centers`)

### GET `/api/known-centers`
Centros conocidos cercanos a una ubicación.

**Query Parameters:**
- `latitude`, `longitude` (number, requerido)
- `radiusKm` (por defecto: 10), `limit` (por defecto: 3)
- `userId` (opcional) — Filtra centers que hayan sido destino de al menos 1 travel del usuario en los últimos 365 días.

---

## Users (`/api/users`)

### GET `/api/users`
Obtiene todos los usuarios ordenados por `userId`.

---

### GET `/api/users/:userId`
Obtiene un usuario por ID.

---

### GET `/api/users/check-guest-data`
Verifica si existen datos de invitado.

**Response:** `{ hasGuestData, travelCount, visitCount }`

---

### POST `/api/users`
Crea un usuario.

**Request Body:** `userId` (number, requerido y único), `name` (requerido)

**Errores:** 409 si el userId ya existe

---

### POST `/api/users/:userId/migrate`
Migra datos de invitado al usuario.

**Response:** `{ success, travelsMigrated, visitsMigrated }`

---

### PUT `/api/users/:userId`
Actualiza un usuario.

**Request Body:** `name` (opcional)

---

### DELETE `/api/users/:userId`
Elimina un usuario.

**Response:** 204 No Content

---

## Export (`/api/export`)

Endpoints de solo lectura pensados para sincronizar una copia local de los datos (ej. la app Android) por trimestre, en lugar de traer todo el histórico de una vez.

### GET `/api/export/quarters`
Lista los trimestres que tienen viajes registrados, calculado a partir de las fechas reales de `Travel.startTime` (no incluye trimestres vacíos). Ordenados del más reciente al más viejo.

**Query Parameters:** `userId` (opcional)

**Response:** `{ quarters: [{ quarter: "2023-Q1", travelCount }] }`

---

### GET `/api/export/travels`
Export completo de un trimestre, normalizado: `travels`/`visits` referencian `origin`, `destination`, `location` y `crosses` por ID (no poblados), y las `locations`/`crosses` únicas referenciadas se listan aparte para evitar repetir el mismo objeto en cada travel.

**Query Parameters:** `quarter` (requerido, formato `YYYY-Qn`, ej. `2023-Q1`), `userId` (opcional)

**Response:** `{ schemaVersion, generatedAt, quarter, locations: [...], crosses: [...], travels: [...], visits: [...] }`

---

## Notas Generales

### Parámetros de Fecha
- Formato ISO para `dateFrom` y `dateTo`
- Sin zona horaria (`2026-03-10T00:00`) se interpretan como hora argentina literal, igual que las fechas guardadas, sin importar la zona del servidor
- Un viaje pertenece al rango en el que **empieza**, aunque termine después
- Por defecto: últimos 30 días (algunos endpoints usan 100 días)

### Filtrado por Usuario
- `userId` opcional en la mayoría de endpoints
- Sin `userId` = datos de invitado (guest data)

### Códigos HTTP
- **200**: OK | **201**: Creado | **204**: Sin contenido
- **400**: Error de validación | **404**: No encontrado
- **409**: Conflicto | **500**: Error del servidor

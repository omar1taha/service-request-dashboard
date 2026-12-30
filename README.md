# Service Request Operations Dashboard

A dashboard for operations staff to monitor service requests, follow providers on
a live map, and cancel pending requests. Built with Next.js (App Router),
TypeScript, Tailwind CSS, TanStack Query, and TanStack Table. All data is
synthetic.

## Setup

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3101 and sign in with a test account.

## Checks

```bash
npm run lint
npm run build # includes type checking
npm test      # unit, API, and component tests
```

## Test accounts

| Role              | Email                | Password      |
| ----------------- | -------------------- | ------------- |
| Operations Admin  | `admin@example.com`  | `admin-test`  |
| Read-only Viewer  | `viewer@example.com` | `viewer-test` |

Sessions last 30 minutes. To see the expiry flow quickly, shorten them:

```bash
SESSION_DURATION_SECONDS=20 npm run dev
```

This is the only setting, and it is optional. See `.env.example`.

## Mock API

| Method | Endpoint                   | Purpose                                    |
| ------ | -------------------------- | ------------------------------------------ |
| POST   | `/api/auth/login`          | Start a test session                       |
| GET    | `/api/auth/me`             | Current user and role                      |
| POST   | `/api/auth/logout`         | End the test session                       |
| GET    | `/api/requests`            | Search, filter, sort, and paginate requests |
| GET    | `/api/requests/:id`        | Request details                            |
| POST   | `/api/requests/:id/cancel` | Cancel a pending request (admin only)      |
| GET    | `/api/providers`           | Provider status and latest coordinates     |
| GET    | `/api/events`              | Live changes (Server-Sent Events)          |

`GET /api/requests` accepts `search`, `status`, `sort`, `order`, `page`, and
`pageSize` (up to 50).

Data is synthetic and held in memory, so restarting the server resets it.

## Map

The map uses Leaflet with OpenStreetMap tiles, so it needs internet access but no
account or key. Without the tiles, the markers and the provider list still work.

## Live updates

A simulator starts at the first sign-in and makes a change every 3 seconds. It
follows a fixed sequence, and sometimes repeats an event or sends an old one so that the app has to ignore it. When few requests are
pending, it adds new ones, so there is always something to accept or cancel.
Requests change only while someone is connected; providers keep moving.

## Architecture

```text
src/app/(protected)   Signed-in pages; their layout holds the live connection
src/app/api           Route handlers: HTTP and permission checks only
src/server            Business rules, sessions, seed data, and the simulator
src/components        UI, grouped by feature
src/lib               Code shared by the browser and server, including API types
```

- **One change path.** `src/server/changes.ts` saves each request or provider
  change, raises its version, and sends the event. The simulator and the cancel
  endpoint both use it, so the API and live events cannot disagree.
- **The URL holds the list's search, filter, sort, and page.** Refresh, Back, and
  shared links work. The API does the filtering, sorting, and pagination.
- **TanStack Query holds server data.** After a cancel, the details, list, and
  counts are fetched again rather than edited by hand.
- **Leaflet is used directly.** One small component is enough for this map.

## Synchronization

Updates only travel from server to browser, so the app uses Server-Sent Events
rather than WebSocket.

- Each event has an event ID, an entity ID, the entity's new version, and the
  changed fields. The browser ignores a version it has already seen or passed.
- Provider events update the cached data. Request events trigger a new fetch,
  because filters and counts depend on every request.
- Every time the connection opens, the app reloads its data from the API, which
  covers anything missed while disconnected.
- After a lost connection, the app retries every 3 seconds. It shows "Reconnecting", then "Disconnected" after 3 failures.
- A provider location older than 60 seconds is marked as stale.

## Security

In this project:

- The API checks the session and role on every call. Hiding the Cancel button for
  viewers is only a convenience.
- The session is a random token in an `httpOnly`, `SameSite=Lax` cookie, which is
  also `Secure` over HTTPS. The browser never stores the token in JavaScript.
- Live connections close when their session ends.
- The return address after sign-in must be a path inside this app.
- The client contains no secrets. The test passwords are public on purpose.

In production:

- **Session cookies:** use a `__Host-` cookie that is always `Secure`. Keep sessions
  in a shared store such as Redis, issue a new token at sign-in, and enforce idle
  and absolute time limits. Use an identity provider, or hash passwords with
  Argon2id, and limit sign-in attempts.
- **CSRF:** `SameSite=Lax` already keeps the cookie out of cross-site POST requests.
  Also check the `Origin` header on every request that changes data, and add a
  CSRF token if other subdomains are not trusted.
- **Backend authorization:** keep the checks in the service that owns the data. Check
  the role and whether the user may act on that specific request, deny by default,
  and record each cancellation in an audit log. Check the status and cancel in one
  database transaction, so two admins cannot both succeed.
- Add a Content Security Policy and other security headers.

## Limitations

- Data, sessions, and events live in one server process. They reset on restart and
  are not shared between servers. Production needs a database and a message broker.
- Over HTTP/1.1, browsers allow about six connections per site, and each open tab
  uses one. HTTP/2 avoids this.
- Stale locations are judged by the browser's clock, so a wrong clock affects them.
- OpenStreetMap's public tiles suit a demo, not heavy production use.

## Assumptions

- Only pending requests can be cancelled, and cancelling is final.
- The summary counts cover all requests, whatever the filters.
- Viewers can see everything that admins can.
- Dates use the browser's time zone.

All required features are implemented. Of the optional enhancements, none are
included: WebSocket, marker clustering, charts, CSV export, Docker, and CI.

# StreamHub — Twitch-style live streaming demo

A portfolio-grade live streaming platform: a streamer goes live from the browser and
viewers watch over WebRTC with sub-second latency, with live chat alongside.

- **Live media**: self-hosted [LiveKit](https://livekit.io/) (WebRTC SFU) — the
  game feed is the primary screen-share track. Browser screen share is available
  for demo streaming, and OBS can publish the same game feed through LiveKit
  Ingress (WHIP). Camera is an optional facecam track.
- **Chat**: Socket.IO + Redis adapter, separate realtime plane from media.
- **Backend**: NestJS, Clean Architecture (domain / application / infrastructure /
  presentation per feature), Prisma + Postgres.
- **Frontend**: Next.js App Router, Tailwind, shadcn/ui-style components.
- **Auth**: NextAuth (JWT), verified by the API via a shared secret.

## Monorepo layout

```
apps/
  api/      NestJS backend (Clean Architecture per feature)
  web/      Next.js frontend (App Router)
packages/
  types/    Shared DTOs + Socket.IO event types
infra/
  docker-compose.yml   Postgres + Redis + self-hosted LiveKit + Ingress
  livekit.yaml          Dev LiveKit server config (dev key/secret)
  ingress.yaml          Dev LiveKit Ingress config for OBS/WHIP
```

## Run it (clean checkout)

**Prerequisites**: Node 20+, pnpm (via corepack), Docker.

```bash
corepack enable   # if pnpm isn't already available
pnpm install
```

### 1. Start infrastructure (Postgres, Redis, LiveKit, Ingress)

```bash
docker compose -f infra/docker-compose.yml up -d
```

> Postgres is mapped to host port **5433** and Redis to **6380** (not the defaults) to
> avoid clashing with any locally-installed Postgres/Redis. LiveKit uses its normal
> ports 7880-7882. The local WHIP ingress endpoint is exposed at
> `http://localhost:8080/whip` and uses UDP `7885`. See `infra/docker-compose.yml`,
> `infra/livekit.yaml`, and `infra/ingress.yaml`.

### 2. Configure environment

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

The defaults in both files are wired to match each other and the infra above — no
edits needed for local dev.

### 3. Database: migrate + seed

```bash
pnpm --filter @streaming/api prisma:migrate   # creates tables
pnpm --filter @streaming/api prisma:seed      # creates demo user + "demo" channel
```

Seed creates:
- User `demo@streaming.local` / `demo1234`
- Channel `demo` (`deliveryMode: webrtc`), owned by that user

### 4. Run both apps

```bash
pnpm dev
```

- API: http://localhost:3001
- Web: http://localhost:3000

### 5. Try it

- Browser demo: open `http://localhost:3000/studio/demo`, choose **Browser screen
  share**, click **Go Live**, and share the game/window. Facecam and mic stay off
  until you toggle them in the custom stream controls.
- OBS/WHIP: open `http://localhost:3000/studio/demo`, choose **OBS via WHIP**,
  click **Go Live**, then paste the returned WHIP URL and stream key into OBS.
- Viewers use the same page for both sources:
  `http://localhost:3000/channel/demo`. The screen-share game feed is the main video;
  facecam appears in the corner only while the streamer has enabled it.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test          # unit tests (in-memory fakes, no Docker needed)
pnpm --filter @streaming/api test:e2e   # needs Postgres up + migrated/seeded
```

## Architecture notes

Each backend feature (`channel`, `stream`, `chat`, ...) under `apps/api/src/<feature>`
follows the same four layers, with dependencies pointing inward only:

- `domain/` — entities, value types, framework-free domain errors.
- `application/` — use cases + ports (interfaces). Use cases depend only on ports.
- `infrastructure/` — adapters implementing ports (Prisma repos, LiveKit, Socket.IO).
- `presentation/` — controllers, WS gateways, DTOs, presenters.

Ports are bound to adapters via DI tokens (`Symbol`s) in each feature's module, which
acts as the composition root. Domain errors extend a framework-free `DomainError` base
class and are mapped to HTTP responses by `DomainExceptionFilter`.

See `NOTES.md` for build-order decisions and any deviations from the original spec.

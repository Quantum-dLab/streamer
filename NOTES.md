# Build notes / decisions

## M1 — monorepo scaffold

- pnpm workspaces + Turborepo. `apps/api` (NestJS 10.4), `apps/web` (Next.js 14.2 App
  Router), `packages/types` (shared DTOs + Socket.IO event types, built with tsup to
  ESM+CJS).
- **Version pins**: chose NestJS 10.x / Prisma 5.20 / Next 14.2 / React 18.3 / ESLint 8
  over the very latest majors (Nest 11, Prisma 7, Next 16, React 19, ESLint 10, which
  were current on npm at scaffold time). Those majors landed very recently and carry
  breaking changes (Prisma 7's generator rewrite, TS 6, etc.) that add risk without
  benefit for a portfolio demo. Versions are pinned exactly in each `package.json`.
- **Ports**: a system Postgres/Redis were already running on the dev machine's default
  ports (5432/6379), so `infra/docker-compose.yml` maps Postgres to host `5433` and
  Redis to host `6380`. `apps/api/.env.example` matches. LiveKit ports are unchanged
  (7880-7882).
- Clean Architecture per feature: `domain/ application/ infrastructure/ presentation/`,
  inward-only deps, ports bound via DI Symbols in each feature module
  (`channel.module.ts` is the composition root for the channel feature).
- `DomainError` base class (framework-free) lives in `src/common/domain`; a single
  `DomainExceptionFilter` maps error codes to HTTP statuses.
- Channel feature implemented: `GetChannelBySlugUseCase`, `ListChannelsUseCase`,
  `CreateChannelUseCase` (create not yet exposed via controller — wired with
  JwtAuthGuard in M5), Prisma repository + mapper, presenter, controller
  (`GET /channels`, `GET /channels/:slug`).
- Unit tests use a hand-written `InMemoryChannelRepository` (no Nest/Prisma). One e2e
  smoke test boots the full Nest app against the real (dockerized) Postgres and hits
  `GET /channels/:slug`.
- Seed creates `demo@streaming.local` / `demo1234` (User) and channel `demo`
  (`deliveryMode: webrtc`).
- Web: Tailwind + shadcn-style CSS variable theme (dark by default) set up now so M2's
  UI shell doesn't need to redo theming. Home page does a server-side fetch of
  `GET /channels` to prove the API wiring end to end.

## M2 — Twitch UI shell

- shadcn-style primitives added under `src/components/ui`: `Button` (cva variants),
  `Input`, `Avatar`, `Badge` (added a `live` variant driven by the `--live` CSS var from
  M1's theme).
- Channel components: `LiveBadge`, `ChannelAvatar` (initials avatar, live ring), and
  `ChannelCard` (used in the browse grid).
- Layout: `TopNav` (logo + search box, submits `?q=` to `/`), `Sidebar` (live channels
  first, then offline, `hidden md:block`), and `AppShell` composing both around
  `children`. Root layout now does the `GET /channels` fetch once and passes the list
  into `AppShell` for the sidebar; the home page does its own (optionally filtered)
  fetch for the browse grid.
- Home page (`/`) supports `?q=` search via `ListChannelsUseCase`'s Postgres `ILIKE`
  filter (already implemented in M1's `ChannelRepository`).
- New page shells:
  - `/channel/[slug]` — Twitch-style watch layout (`flex-col` on mobile, `flex-row` on
    `lg+`): video area (placeholder, real player wired in M3) on the left/center with
    `LiveBadge` + viewer count when live, chat sidebar placeholder (wired in M4) on the
    right.
  - `/studio/[slug]` — broadcaster page shell with a placeholder "Go Live" panel (real
    `BroadcasterStudio`/LiveKit publish flow wired in M3).
- Verified: `pnpm --filter @streaming/web typecheck/lint` clean,
  `pnpm --filter @streaming/api typecheck/lint/test` clean (10/10 unit tests), both dev
  servers boot and `/`, `/channel/demo`, `/studio/demo` render with data from the API
  (channel name, offline state, etc.); `/channel/does-not-exist` returns 404.

## M3 — Stream feature (Option B, LiveKit WebRTC)

- New `stream` feature under `apps/api/src/stream`, same four-layer structure. It
  reuses the `channel` feature's `ChannelRepository` port (via `ChannelModule` import)
  and the `Channel` entity's existing `goLive`/`endStream` methods — no new domain
  entities needed.
- `StreamTokenService` port (`application/ports/stream-token.port.ts`) has one method,
  `issueToken({ room, identity, name?, canPublish, canSubscribe })`, covering both
  broadcaster and viewer tokens (avoids two near-duplicate methods).
- `LiveKitStreamTokenService` (infrastructure adapter) wraps `livekit-server-sdk`'s
  `AccessToken`. Verified against the installed `livekit-server-sdk@2.15.4` types:
  `AccessToken#toJwt()` is indeed `async` (`Promise<string>`), so the adapter awaits
  it. Token TTL is 1 hour. `ConfigService.getOrThrow` is used for
  `LIVEKIT_API_KEY`/`LIVEKIT_API_SECRET`/`LIVEKIT_URL` — token signing is local (no
  network call), so this works in tests/e2e even without the LiveKit container running.
- Use cases:
  - `StartBroadcastUseCase` — looks up the channel by slug, accepts `sourceType`
    (`browser` by default, `whip` for OBS), calls `channel.goLive(room)` where
    `room = "channel-<slug>"`, persists, and returns a publish+subscribe token for
    identity `"host"`. For `whip`, it also provisions/reuses a LiveKit WHIP ingress
    whose media is published as `SCREEN_SHARE` / `SCREEN_SHARE_AUDIO` under a
    `game-<slug>` participant.
  - `EndBroadcastUseCase` — calls `channel.endStream(null)`; throws
    `ChannelNotLiveError` (409) if the channel is already offline.
  - `IssueViewerTokenUseCase` — throws `ChannelNotFoundError`/`ChannelNotLiveError` (409)
    if the channel doesn't exist or isn't live; otherwise issues a subscribe-only token
    for a random `viewer-<uuid>` identity.
- **Deliberate scope decision**: these use cases do **not** yet enforce channel
  ownership, even though `ChannelOwnershipError` (403) already exists from M1. The
  milestone plan puts "JwtAuthGuard restricts go live to channel owner" in M5, and
  enforcing it earlier would make `/studio/:slug` unusable until auth exists (M3's
  definition of done is "open `/studio/demo` → Go Live" with no login yet). M5 will add
  the ownership check (likely a guard that loads the channel and compares
  `req.user.id`).
- `StreamController` is `@Controller('channels/:slug')` with
  `POST broadcast/start`, `POST broadcast/end`, `POST viewer-token` — coexists with
  `ChannelController`'s `@Controller('channels')` GET routes without collisions.
- Frontend: `BroadcasterStudio` (`/studio/:slug`) and `LiveStreamPlayer`
  (`/channel/:slug`), both client components using `@livekit/components-react`.
  Verified against the installed `2.9.21` types: `LiveKitRoom`, `RoomAudioRenderer`,
  `VideoTrack`, and `useTracks` all export as expected; `useTracks([Track.Source.Camera])`
  defaults `onlySubscribed: true`, which still includes the local participant's own
  published track (so the broadcaster's self-preview works without extra options).
  `@livekit/components-styles` is imported directly in these client components —
  confirmed this doesn't break `next build` (production build succeeds).
  - `LiveStreamPlayer` polls `POST /channels/:slug/viewer-token` every 5s while
    offline (handles the "viewer opens the tab before the streamer goes live" case) and
    re-enters the poll loop if the LiveKit room disconnects (stream ended).
  - `BroadcasterStudio` is game-style, not meeting-style. It never auto-publishes
    camera or mic and does not use LiveKit's meeting `ControlBar`. The game source is
    either browser screen share (`Track.Source.ScreenShare`) or OBS via LiveKit
    Ingress (WHIP). Facecam and mic are custom controls that call
    `setCameraEnabled` / `setMicrophoneEnabled` independently.
  - `LiveStreamPlayer` renders `Track.Source.ScreenShare` as the main video and
    overlays the host camera only while an unmuted camera track exists. The viewer is
    identical for browser screen share and OBS/WHIP.
- Verified end-to-end via curl against the dockerized LiveKit + Postgres: start →
  `isLive: true`, `liveKitRoom: "channel-demo"`, valid JWT returned; viewer-token while
  live → valid JWT; end → `isLive: false`; viewer-token while offline → `409
  CHANNEL_NOT_LIVE`. Added `test/stream.e2e-spec.ts` covering this lifecycle (4 e2e
  tests total, all passing), plus 9 new unit tests (27 total) for the three use cases
  using `InMemoryChannelRepository` + a hand-written `FakeStreamTokenService`.
  `pnpm --filter @streaming/web build` and `typecheck`/`lint` for both apps are clean.
- Not yet verified in this session: an actual browser granting camera/mic permissions
  end-to-end (sandbox has no display/camera). The API + token issuance + page
  rendering are confirmed; a real browser run is the next manual check.
- **Fixed a pre-existing gap**: `packages/types` had a `lint` script
  (`eslint src --max-warnings 0`) but no ESLint config or dependency, so `pnpm -r lint`
  failed with `eslint: not found` (this was masked in M1/M2 because only
  per-app-filtered lint commands had been run, never the repo-wide `pnpm -r lint`).
  Added `.eslintrc.cjs` (same rules as `apps/api`, minus Nest-specific bits) and the
  matching `eslint`/`@typescript-eslint/*`/`eslint-config-prettier` devDependencies.

## Still to do (per milestone plan)
- M4: Chat over Socket.IO + Redis adapter.
- M5: NextAuth JWT + owner-only broadcast guard + polish.

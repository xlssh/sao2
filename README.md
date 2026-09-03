# SAO II — Player Wiki & Database

Unofficial, text-only player database compiled from static `EN_US` game client configs (`cfg_*.json`).
Live: `https://<owner>.github.io/sao2/` (GitHub Pages, `/sao2/` base, hash routing).

## Quick start

```bash
npm ci
npm run dev        # syncs data + starts Vite on :3000
npm test           # node --test: calculators + scope registry
npm run validate-data
npm run build      # sync + validate + vite build → dist/
```

## Data pipeline (datamining updates)

1. Drop new `cfg_*.json` files in the repo root (all are tracked except engine internals:
   `cfg_battle_setting`, `cfg_battle_shade`, `cfg_filter`, `cfg_system`, `cfg_figure`).
2. `npm run sync-data` — copies to `public/data/` + regenerates `public/data/manifest.json`
   (`{version, count, files: {key: {file, rows, bytes, hash}}}`).
3. `npm run validate-data && npm test` — must pass before push.
4. Push to `main`/`master` → GitHub Action verifies, builds, deploys `dist/` to `gh-pages`.

Audit helper: `npm run audit-configs` prints `file,rows,kb,keys` CSV for triage.

## Architecture

- `src/lib/dataScopes.js` — single registry: config file → lazy-load scope per route,
  plus `ROUTE_SCOPES` (route → scope) and `FILE_ROUTES` (view → routes).
  Core scope (`heroes`, `items`, `skillsActive`, `skillsPassive`, `equipments`, `bosses`)
  preloads for global search + cross-links. Heavy tables (`armies`, `dramaWords`, `raids`)
  live in lazy `bestiary`/`story` scopes fetched only on those routes.
- `src/hooks/useGameData.jsx` — manifest-aware provider, per-file status, per-scope retry
  (one bad JSON no longer fails the whole app).
- `src/components/ScopeGate.jsx` + `ErrorBoundary.jsx` — route-level loading/error states.
- `src/components/GlobalSearch.jsx` — full-text search over core tables (heroes, skills,
  items, gear, bosses) plus any already-visited route tables → deep links
  (`#/heroes/1001`, `/items?q=`, `/smithy?part=1&q=`, `/bosses?floor=`, `/chapters?q=` …).
  Every list filter seeds from `?q=` so results are shareable.
- `src/lib/calc.js` — pure, tested math: skill scaling, drop weights, vitality cap, cost sums,
  rate-string parsing, client CP formula (`cpFromAttrs`), sanitized skill-desc rendering.
- `tests/scope-coverage.test.js` — regression test: no view may read keys outside its
  route's scope (catches visit-order-only data bugs).
- Routes use `HashRouter` (GH Pages-safe, no 404 hacks) + `React.lazy` code-splitting
  (vendor/icons split; each view is its own chunk).

## Coverage (130 tables)

Reference: events (+phase milestones), heroes, progression (grades/stars/plus-points/levels/trains/ranks/friendship/jobs),
skills & talents (+1→max calc, passive math decoder), items/chests/sources (+farm lookup),
smithy & upgrades (+cost planner), shops + timed series/lottery/products/swop (+value comparator),
pets (+evolution paths), codex (unlocks/guides/NPCs/scenes), bestiary (armies↔raids/bosses/wanted),
story archive (spoiler-gated dialogue).
Labs: synergy (+ratios/buff shop), gacha sim (real banner rates, pity, rate-up table),
bosses + world ranks, chapters/raids/challenge/conquest/cruise, arena/coliseum/guild-war,
quests (bounty/wanted/waves/loop) + check-in/welfare calendar, event casino (roulette/slots/treasure/forge/EV),
guild hall & stewards, monopoly, gear (+expected-cost plan), homeland (+previews/stewards),
max-out planner, CP estimator (labeled estimate — damage is server-side).
Account: vitality tracker, mailroom, VIP (+full unlock matrix), gift vault.

## Production notes

- Text-only by design (no sprite art). SEO: meta/OG/canonical, `robots.txt`, `sitemap.xml`.
- Accessibility: skip link, labeled filters, tab roles, focus states, `aria-busy` loaders.
- Disclaimer: unofficial player utility; game texts/assets belong to their owners.

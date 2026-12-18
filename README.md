# Painel do Brasileirão (Brazilian Soccer Championship Dashboard)

A static dashboard that answers one question for any of the 20 Brasileirão Série A clubs: **is the team above or below the pace needed for each goal?**

Pick a team and its season is split into blocks of 6 matches. For each block the dashboard compares the points earned with the minimum target for three objectives — **Title**, **Libertadores** and **Pré-Libertadores** — and shows the block balance and the running total.

UI texts are in Brazilian Portuguese. Other languages will be supported soon.

> **Disclaimer**

> Dividing the season into six blocks plus an extra block, with specific point targets for each phase, helps with stage-by-stage tracking, adjusting the strategy for each series of matches, and maintaining focus on short- and medium-term goals. Historically, teams have already achieved their goals between rounds 32 and 36, with rounds 37 and 38 serving as mere formalities. That is why the extra block was created.

> The targets are based on projections by the Department of Mathematics at Universidade Federal de Minas Gerais (UFMG) [UFMG Mathematics Department](https://www.mat.ufmg.br/futebol/serie-a/), as cited in the reference and may be adjusted in the final stretch of the championship, based on the competition’s average score.

## How it works
 
![Data flow: football-data.org to Worker (Cron) to KV/R2 to Pages React app](docs/architecture.svg)
 
- A scheduled **Cloudflare Worker** fetches matches, standings and teams, normalizes and validates them, and stores the last valid json file in **KV**. Crests are downloaded once into **R2**.
- If the API fails or validation fails, the previous valid data is kept and the reason is logged.
- The **React** app (Cloudflare Pages) only reads the published JSON from the same origin. The API token never reaches the browser.
- All calculation runs in the client, in a pure shared module, so changing a target needs no new data collection.

## Tech stack
 
| Area | Tools |
|---|---|
| Front end | React, Vite, Material-UI, TypeScript |
| Back end | Cloudflare Workers (Cron Triggers), KV, R2, Wrangler |
| Shared | Pure TypeScript calculation module and types |
| Quality | Vitest, React Testing Library, jsdom, ESLint (flat config) |
| Tooling | npm workspaces, GitHub Actions for deploy |

## Data sources
 
- **[football-data.org](https://www.football-data.org/)**: matches, results and standings. Each run uses 3 calls and retries on `429`.
- **Reference**: the target totals (Title 75, Libertadores 64, Pré-Libertadores 57). These numbers are projections by the Universidade Federal de Minas Gerais [UFMG Mathematics Department](https://www.mat.ufmg.br/futebol/serie-a/) (95% to 99% chance per scenario). The goals are subject to change based on the teams' standings in the current season. Rules regarding relegation and division retention were not taken into account.

## Repository layout
 
```
FE/       React app (Vite)
BE/       Worker: collection, normalization, validation, storage
shared/   Types and pure calculation module
```
 
## Getting started
 
Requirements: Node.js with npm, a football-data.org token, a Cloudflare account with KV and R2, and Wrangler.
 
```bash
npm install
cp BE/.dev.vars.example BE/.dev.vars   # set FOOTBALL_DATA_TOKEN
npm run dev:be                         # then open http://localhost:8787/__scheduled to run the first collection
npm run dev:fe                         # Vite proxies /data.json and /crests/* to the local Worker
```
 
Validation:
 
```bash
npm test
npm run lint
npm run build
```
 
In production the token lives only as a Worker secret (`wrangler secret put FOOTBALL_DATA_TOKEN`). Never commit it.
 
## Out of scope (for now)
 
Accounts, a custom back end or database, odds, player statistics, and any data beyond matches, results and standings.
 
## Roadmap and growth ideas
 
1. **Simulation**: project future blocks and show what is still needed to hit each target. A starting point is the UFMG win/draw/loss probabilities per team (home and away), giving expected points of `3 × P(win) + 1 × P(draw)` per match. How to display uncertainty is still open.
2. **Retrospective validation**: compare, round by round, what the dashboard projected with what happened. The Worker already stores a `history:round-NN` snapshot for each completed round to enable this.
3. **Live targets from UFMG**: replace the fixed totals with a trusted, credited source once one is available.
4. **Per-club projections**: all 20 clubs fed by the API, each with its own projection.
5. **Other competitions**: the block and target model could be extended to other leagues.

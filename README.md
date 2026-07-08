# World Cup 2026 Simulator

A local sports-analytics dashboard that predicts and simulates the 2026 FIFA
World Cup: 48 teams, 12 groups, the full 72-match group-stage calendar,
explainable match predictions, 10,000-run Monte Carlo tournament simulations,
and a prediction-vs-reality scoring system.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173

`npm run build` type-checks and produces a production build; `npm run preview` serves it.

## Pages

| Route | What it does |
|---|---|
| `/` | Dashboard: tournament favorite, best qualifier, most balanced match, highest-xG match, prediction score, title contenders. |
| `/groups` | All 12 group tables (projected vs real standings), qualification probabilities, best third-placed ranking. |
| `/calendar` | Full group-stage schedule with filters (group, date, team, venue), predicted scores, 1X2 probabilities, explanations, real-result entry. |
| `/knockout` | Real knockout bracket: completed R32/R16 results, quarterfinal predictions with advance probabilities (extra time + penalty tie-breaks), remaining-bracket title odds. |
| `/match/:id` | Match detail: xG, score probability matrix, influential factors, venue/altitude/weather data, simulate 1× or 10,000×. Works for group and knockout matches. |
| `/results` | Enter real scores, recalculated standings, prediction accuracy metrics (3 pts exact score, 1 pt correct outcome). |
| `/settings` | Sliders for every model weight, Monte Carlo recalculation, default restore, editable injury impacts per team. |

## How the model works

1. **Team strength (0-100)** — normalized weighted blend of FIFA ranking, Elo,
   market value, recent form, player quality, chemistry, experience and coach
   quality (`src/utils/predictionModel.ts`), minus injury impact and a squad
   age-curve penalty (peak ~27). Weights are editable in Settings.
2. **Expected goals** — attack vs defense profiles plus the strength gap give a
   base xG, adjusted by:
   - **Set-piece threat** (independent xG component),
   - **Goalkeeper quality** (a strong keeper suppresses the opponent's xG),
   - **Host-nation home advantage**,
   - **Altitude** vs each team's adaptation (venues above 800 m),
   - **Heat** via an apparent "feels-like" temperature combining the venue's
     June temperature, humidity and kickoff time (indoor venues are controlled),
   - **Rest days** and **travel** (this leg plus cumulative tournament travel),
     both softened by **squad depth**.
3. **Dixon-Coles Poisson matrix** — xG feeds a 0-0 to 6-6 probability matrix
   with the Dixon-Coles low-score correction, which calibrates draws and low
   scores far better than naive independent Poisson. From it the model derives
   1X2 probabilities, the most likely scoreline, alternatives and confidence.
4. **Monte Carlo** — full-tournament simulations (`src/utils/monteCarlo.ts`)
   run in a **Web Worker** (`simulation.worker.ts` / `simulationClient.ts`) so
   the UI stays responsive at any depth. The count is selectable in Settings
   (10,000 / 100,000 / 500,000 / 1,000,000); a million iterations finishes in
   roughly a minute off the main thread. Matches with real results entered are
   fixed; everything else is sampled. Produces probabilities of finishing
   1st/2nd, qualifying as a best third, reaching each knockout round and winning
   the title.
5. **Knockout stage** — a PROVISIONAL bracket (`src/utils/knockout.ts`) seeds
   the 32 qualifiers by group performance. Extra time / penalties blend raw
   strength with each team's **big-game temperament**. The module is isolated so
   FIFA's official Round-of-32 grid can replace it later.
6. **Tiebreakers** — points, goal difference, goals scored, head-to-head, fair
   play, FIFA ranking — isolated and configurable in `src/utils/standings.ts`.

### World Cup history & head-to-head

Each team carries its **real World Cup record through 2022** (`src/data/worldCupHistory.ts`):
appearances, titles, best-ever finish, last appearance and confederation. These
feed a normalized **pedigree** score (small editable weight, so it nudges rather
than dominates) and are shown in full on the match-detail page.

**Head-to-head** World Cup meetings between the 2026 group opponents live in
`src/data/headToHead.ts` — only historically verified results are listed (e.g.
Croatia 2-1 England in the 2018 semi-final, Senegal 1-0 France in 2002, Brazil's
three wins over Scotland); every other pair shows "no recorded meetings" and is
editable. Head-to-head is informational and does not silently alter the xG.

### Variables used per team

FIFA ranking · Elo · squad market value · attack · defense · goalkeeper ·
set-piece threat · recent form · player quality · chemistry · experience ·
coach quality · squad depth · big-game temperament · average age · climate
adaptation · altitude adaptation · World Cup pedigree (titles / best finish /
appearances) · confederation · injuries/absences (editable) · fair-play points.
Per match: venue altitude, feels-like temperature (temp + humidity + kickoff
time), indoor/outdoor, host-nation advantage, rest days, per-leg and cumulative
travel distance, head-to-head World Cup history.

## Data

- **Real:** groups, fixtures, venues, coordinates, altitudes.
- **Estimated (editable):** team ratings, Elo, market values, June climate
  profiles — all in `src/data/`, no API key needed. Update them manually as
  better data appears.
- **Persisted in localStorage:** model weights, real results, injury
  adjustments, and the latest simulation.

## Structure

```
src/
  data/        teams, groups, fixtures, venues, default weights
  types/       all TypeScript interfaces
  utils/       prediction model, standings/tiebreakers, knockout, Monte Carlo,
               comparison metrics, localStorage, formatting
  context/     AppContext: state + persistence + simulation orchestration
  components/  layout, group table, fixture card, probability bar,
               score matrix, explanations, sliders, result inputs
  pages/       Dashboard, Groups, Calendar, MatchDetail, Results, Settings
```

All probabilities shown are estimates from a simulation model — never certainties.

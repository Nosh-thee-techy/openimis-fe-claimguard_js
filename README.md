# ClaimGuard — Frontend Module (`openimis-fe-claimguard_js`)

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Track 3](https://img.shields.io/badge/Track-3%20Claims%20%26%20Fraud-2ea44f)](https://openimis.org)
[![Hackathon](https://img.shields.io/badge/Tag-v1.0--hackathon-teal)](https://github.com/Nosh-thee-techy/openimis-fe-claimguard_js/releases/tag/v1.0-hackathon)

**Technikali / openIMIS Hackathon submission** — Track 3 (Claims Management & Fraud Detection)  
Cross-tracks: Track 5 (AI & Emerging Tech) · Track 1 (Innovation)

React module (`@openimis/fe-claimguard`) that surfaces explainable fraud scores inside the openIMIS claims UI — priority queue, analytics dashboard, XAI analysis panel, and human override workflow.

---

## Related repositories

| Repo | Role |
|------|------|
| [openimis-be-claimguard_py](https://github.com/Nosh-thee-techy/openimis-be-claimguard_py) | Django scoring engine, GraphQL & REST API |
| [openimis-fe_js](https://github.com/Nosh-thee-techy/openimis-fe_js) | Frontend assembly (`openimis.json` registration) |
| [openimis-be_py](https://github.com/Nosh-thee-techy/openimis-be_py) | Backend assembly |
| [openimis-dist_dkr](https://github.com/Nosh-thee-techy/openimis-dist_dkr) | Docker Compose deployment + full setup guide |

---

## UI components

| Component | Where it appears | Purpose |
|-----------|------------------|---------|
| **FraudDashboardPage** | Claims → ClaimGuard Dashboard | KPI cards, risk distribution, priority queue table |
| **ClaimGuardPriorityQueue** | Claims list (Searcher) | Top 15 flagged claims, sorted by risk |
| **FraudSummaryBanner** | Claims list | Live tier counts + link to dashboard |
| **ClaimGuardXaiPanel** | Claim review page | Risk gauge, rule/ML breakdown, trigger checklist, override actions |
| **OverrideModal** | Claim review | Captures auditor justification for audit log |

---

## Screenshots

- **Dashboard** — gradient card layout with KPI metrics, distribution bar, and ranked queue
- **XAI Panel** — two-column layout: score gauge + rule/ML cards on the left, AI verdict + trigger grid on the right

---

## Installation

### Link into openIMIS frontend assembly

In `openimis-fe_js/openimis.json`:

```json
{ "name": "claimguard", "npm": "@openimis/fe-claimguard@file:../openimis-fe-claimguard_js" }
```

In `openimis-fe_js/package.json`:

```json
"@openimis/fe-claimguard": "file:../openimis-fe-claimguard_js"
```

### Build

```bash
cd openimis-fe-claimguard_js
npm install
npm run build
```

Then rebuild the frontend assembly or use the Docker setup in [openimis-dist_dkr](https://github.com/Nosh-thee-techy/openimis-dist_dkr).

---

## Development

```bash
npm run build    # production bundle → dist/
npm run start    # rollup watch mode
```

The module registers hooks in `src/index.js`:

- `claim.Searcher` — banner + priority queue
- `claim.MasterPanel` — XAI analysis panel
- `core.Router` — `/claim/claimguard/dashboard` route
- `claim.MainMenu` — dashboard menu entry

---

## GraphQL queries used

```graphql
query ClaimFraudScores($tier: String, $limit: Int) {
  claimFraudScores(tier: $tier, limit: $limit) { ... }
}

query ClaimFraudScore($claimUuid: String!) {
  claimFraudScore(claimUuid: $claimUuid) { ... }
}

mutation OverrideClaimFraudScore($claimUuid: String!, $riskScore: Int!, $reason: String!) {
  overrideClaimFraudScore(claimUuid: $claimUuid, riskScore: $riskScore, reason: $reason) { ... }
}
```

---

## Tech stack

- React 17 + Redux
- Material UI v5 (`@mui/material`, `@mui/icons-material`)
- `@openimis/fe-core` (GraphQL, routing, i18n)
- Rollup for bundling

---

## License

GNU Affero General Public License v3 — consistent with the openIMIS ecosystem.

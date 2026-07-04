# ClaimGuard — Frontend Module

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Track 3](https://img.shields.io/badge/Track-3%20Claims%20%26%20Fraud-2ea44f)](https://openimis.org)
[![React 17](https://img.shields.io/badge/React-17-61dafb)](https://reactjs.org/)
[![Hackathon](https://img.shields.io/badge/Release-v1.0--hackathon-teal)](https://github.com/Nosh-thee-techy/openimis-fe-claimguard_js/releases/tag/v1.0-hackathon)

**Technikali** · openIMIS Hackathon  
**Track 3** — Claims Management & Fraud Detection  
**Cross-tracks:** Track 5 (AI & Emerging Tech) · Track 1 (Innovation)

> React module (`@openimis/fe-claimguard`) that turns black-box fraud scores into a polished, explainable reviewer experience — priority queue, analytics dashboard, XAI analysis panel, and human override workflow.

---

## Table of contents

- [Problem & solution](#problem--solution)
- [User journey](#user-journey)
- [UI overview](#ui-overview)
- [Module hooks](#module-hooks)
- [Quick start](#quick-start)
- [Development](#development)
- [GraphQL integration](#graphql-integration)
- [Project structure](#project-structure)
- [Related repositories](#related-repositories)
- [License](#license)

---

## Problem & solution

Backend fraud engines produce numbers. Reviewers need **context** — which rules fired, why the ML model flagged a claim, and a clear path to approve or reject with justification.

ClaimGuard's frontend module injects four surfaces into the standard openIMIS claims UI:

| Surface | What the reviewer sees |
|---------|--------------------------|
| **Summary banner** | Live tier counts on the claims list |
| **Priority queue** | Top 15 flagged claims, red-first |
| **Analytics dashboard** | KPI cards, distribution bar, full ranked table |
| **XAI analysis panel** | Risk gauge, rule/ML breakdown, trigger checklist, override actions |

All styling uses a modern card-based layout with gradient backgrounds, consistent with the Technikali dashboard design.

---

## User journey

```mermaid
flowchart LR
    A[Claims list] --> B[Banner: 59 scored · 3 on hold]
    B --> C[Priority queue — click row]
    C --> D[Claim review page]
    D --> E[XAI panel: gauge + triggers]
    E --> F{Tier?}
    F -->|green| G[Auto-approve hint]
    F -->|amber| H[Approve / Reject buttons]
    F -->|red| I[Force override button]
    H --> J[Override modal → audit log]
    I --> J
    A --> K[ClaimGuard Dashboard]
    K --> L[KPI cards + full queue table]
```

---

## UI overview

### ClaimGuard Dashboard (`/front/claim/claimguard/dashboard`)

- Soft gradient background with floating white cards
- **4 KPI metrics** — total scored, auto-approve rate, capital at risk, avg risk score
- **Priority claim card** — highest red/amber claim with one-click review
- **Risk distribution bar** — segmented green / amber / red breakdown
- **Ranked queue table** — all scored claims sorted by tier then score
- **CTA banner** — "Review flagged claims now" with gradient teal styling

### XAI Analysis Panel (claim review page)

Two-column layout inside a gradient wrapper:

**Left column**
- Radial risk gauge (tier-coloured arc, bold centre score)
- Risk tier badge (Auto-Approve / Flag for Review / Auto-Hold)
- Rule engine score card + ML anomaly score card
- Override history (if previously overridden)

**Right column**
- AI Verdict banner with tier-coloured icon and plain-language `decisionReason`
- Trigger checklist grid (2 columns) — 7 rules + ML anomaly, each with ✓/✗ badge
- Flagged count pill (e.g. `2/8 flagged`)
- Resolution section — context-aware action buttons

### Claims list injections

- **FraudSummaryBanner** — colour-coded card with tier summary + "Open full queue" button
- **ClaimGuardPriorityQueue** — compact ranked table above the standard claims searcher

---

## Module hooks

Registered in `src/index.js` via openIMIS extension points:

| Hook | Component | Purpose |
|------|-----------|---------|
| `core.Boot` | `HideJournalDrawer` | Hides journal drawer for cleaner claim review |
| `claim.Searcher` | `FraudSummaryBanner` | Tier summary above claims list |
| `claim.Searcher` | `ClaimGuardPriorityQueue` | Top-15 priority queue |
| `claim.MasterPanel` | `ClaimGuardPanel` → `ClaimGuardXaiPanel` | XAI panel on claim review |
| `core.Router` | `FraudDashboardPage` | `/claim/claimguard/dashboard` route |
| `claim.MainMenu` | Dashboard menu entry | "ClaimGuard Queue" in claims menu |

Redux store key: `claimguard` — holds `scores`, `score`, `fetching`, `submittingOverride`.

---

## Quick start

### Prerequisites

```
parent/
├── openimis-fe-claimguard_js/   ← this repo
├── openimis-fe_js/
├── openimis-be-claimguard_py/
├── openimis-be_py/
└── openimis-dist_dkr/
```

Full stack guide: **[openimis-dist_dkr README](https://github.com/Nosh-thee-techy/openimis-dist_dkr)**

### Link into the frontend assembly

**`openimis-fe_js/openimis.json`:**

```json
{ "name": "claimguard", "npm": "@openimis/fe-claimguard@file:../openimis-fe-claimguard_js" }
```

**`openimis-fe_js/package.json`:**

```json
"@openimis/fe-claimguard": "file:../openimis-fe-claimguard_js"
```

### Build & deploy

```bash
# 1. Build this module
cd openimis-fe-claimguard_js
npm install
npm run build

# 2. Rebuild frontend assembly
cd ../openimis-fe_js
npm run build

# 3. Deploy via Docker (recommended)
cd ../openimis-dist_dkr
docker compose up -d
```

Open **http://localhost/front** → log in as `Admin` / `admin123` → **Claims → ClaimGuard Dashboard**.

---

## Development

```bash
npm install
npm run build     # production bundle → dist/index.js + dist/index.es.js
npm run start     # rollup watch mode
```

### Key components

| File | Role |
|------|------|
| `FraudDashboardPage.js` | Main analytics dashboard |
| `ClaimGuardXaiPanel.js` | XAI analysis panel on claim review |
| `ClaimGuardPriorityQueue.js` | Priority queue on claims list |
| `FraudSummaryBanner.js` | Summary banner on claims list |
| `TriggerChecklist.js` | 7-rule + ML trigger grid |
| `ScoreBreakdown.js` | Rule vs ML mini score cards |
| `RiskGauge.js` | Radial SVG risk gauge |
| `RiskBadge.js` | Tier-coloured chip badge |
| `OverrideModal.js` | Override justification dialog |
| `dashboardTheme.js` | Shared colours, gradients, card styles |
| `actions.js` | GraphQL query/mutation wrappers |
| `reducer.js` | Redux state management |
| `translations/en.json` | All UI strings (i18n-ready) |

---

## GraphQL integration

All data flows through `@openimis/fe-core`'s `graphqlWithVariables`. Requires the backend module running with GraphQL schema registered.

**Fetch priority queue:**

```graphql
query ClaimFraudScores($tier: String, $limit: Int) {
  claimFraudScores(tier: $tier, limit: $limit) {
    id riskScore riskTier badgeColour requiresReview
    decisionReason triggeredRules mlScore ruleScore isOverridden
    claim { id uuid code claimed healthFacility { name } insuree { lastName otherNames } }
  }
}
```

**Fetch single claim score (review page — uses UUID):**

```graphql
query ClaimFraudScore($claimUuid: String!) {
  claimFraudScore(claimUuid: $claimUuid) {
    id riskScore riskTier decisionReason triggeredRules mlScore ruleScore
    isOverridden overrideReason
    claim { id uuid code }
  }
}
```

**Override with justification:**

```graphql
mutation OverrideClaimFraudScore(
  $claimUuid: String!
  $riskScore: Int!
  $reason: String!
) {
  overrideClaimFraudScore(claimUuid: $claimUuid, riskScore: $riskScore, reason: $reason) {
    fraudScore { id riskScore riskTier isOverridden overrideReason }
  }
}
```

Override target scores: approve → 15, reject → 85, force override → 25.

---

## Project structure

```
openimis-fe-claimguard_js/
├── src/
│   ├── index.js                  # Module registration & hooks
│   ├── actions.js                # GraphQL actions
│   ├── reducer.js                # Redux reducer
│   ├── tierUtils.js              # Tier normalisation helpers
│   ├── dashboardTheme.js         # Shared design tokens
│   ├── translations/en.json
│   └── components/
│       ├── FraudDashboardPage.js
│       ├── ClaimGuardXaiPanel.js
│       ├── ClaimGuardPriorityQueue.js
│       ├── FraudSummaryBanner.js
│       ├── ClaimGuardPanel.js
│       ├── DashboardMetricCard.js
│       ├── TierDistributionBar.js
│       ├── ScoreBreakdown.js
│       ├── TriggerChecklist.js
│       ├── RiskGauge.js
│       ├── RiskBadge.js
│       ├── OverrideModal.js
│       └── ...
├── dist/                         # Built output (generated)
├── package.json
└── README.md
```

---

## Tech stack

| Layer | Technology |
|-------|------------|
| UI framework | React 17 |
| State | Redux + react-redux |
| Components | Material UI v5 + `@mui/icons-material` |
| openIMIS integration | `@openimis/fe-core` (GraphQL, routing, i18n) |
| Bundler | Rollup + Babel |
| Styling | MUI `sx` prop + shared `dashboardTheme.js` tokens |

---

## Related repositories

| Repository | Role |
|------------|------|
| [openimis-be-claimguard_py](https://github.com/Nosh-thee-techy/openimis-be-claimguard_py) | Django scoring engine, GraphQL & REST API |
| [openimis-fe_js](https://github.com/Nosh-thee-techy/openimis-fe_js) | Frontend assembly — `openimis.json` registration |
| [openimis-be_py](https://github.com/Nosh-thee-techy/openimis-be_py) | Backend assembly |
| [openimis-dist_dkr](https://github.com/Nosh-thee-techy/openimis-dist_dkr) | Docker Compose stack + full setup guide |

**Submission snapshot:** [`v1.0-hackathon`](https://github.com/Nosh-thee-techy/openimis-fe-claimguard_js/releases/tag/v1.0-hackathon)

---

## License

[GNU Affero General Public License v3](https://www.gnu.org/licenses/agpl-3.0) — consistent with the openIMIS ecosystem.

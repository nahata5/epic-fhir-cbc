# Epic SMART on FHIR CBC Viewer — Design Spec

## Overview

A client-side React single-page application that launches from Epic's embedded browser via the SMART on FHIR EHR launch flow. It authenticates using the OAuth2 public client flow (no backend server), queries the patient's laboratory observations via Epic's FHIR R4 API, and displays the most recent CBC (Complete Blood Count) results in a table with sparkline trend charts.

The app is hosted as static files on GitHub Pages — first on personal GitHub Pages (`tomnahass.github.io`) for sandbox testing, later on GitHub Enterprise for production.

## Architecture

### Deployment Model

- **Pure static SPA** — no server-side code, no API routes, no SSR
- Built with Vite, outputs to `dist/` as HTML + JS + CSS bundles
- Deployed to GitHub Pages via GitHub Actions on push to `main`
- The FHIR API calls happen directly from the browser to Epic's FHIR server — the GitHub Pages host only serves the static assets

### OAuth2 Flow (Public Client)

1. Epic launches the app at `https://tomnahass.github.io/epic-fhir-cbc/?iss=<fhir-server-url>&launch=<launch-token>`
2. The `fhirclient` library reads these parameters and redirects the browser to Epic's authorization endpoint
3. Epic authenticates/authorizes and redirects back to the app's redirect URI with an authorization code
4. `fhirclient` exchanges the code for an access token (public client — no client secret)
5. The app uses the access token to make FHIR API requests

For the sandbox, the FHIR server URL is `https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4`.

### Data Flow

```
Epic EHR → app/?iss=...&launch=...
  → fhirclient → Epic /authorize
  → Epic → app/ (with auth code)
  → fhirclient exchanges code → access token
  → App queries Observation resources by LOINC code
  → Parse, group by component, sort by date
  → Render table (latest values) + sparkline charts (trends)
```

## FHIR Queries

### Strategy

Query for individual CBC component LOINC codes rather than relying on a CBC panel code, since panel grouping varies across Epic implementations.

Query pattern:
```
GET /Observation?patient={patientId}&category=laboratory&code={loinc-codes}&_sort=-date&_count=10
```

The `code` parameter will include all CBC LOINC codes comma-separated in a single request to minimize API calls.

### CBC Components

| Component | LOINC Code | Typical Units | Typical Reference Range |
|-----------|-----------|---------------|------------------------|
| WBC | 6690-2 | 10*3/uL | 4.5-11.0 |
| RBC | 789-8 | 10*6/uL | 4.5-5.5 |
| Hemoglobin | 718-7 | g/dL | 13.5-17.5 |
| Hematocrit | 4544-3 | % | 38.0-50.0 |
| MCV | 787-2 | fL | 80-100 |
| MCH | 785-6 | pg | 27-33 |
| MCHC | 786-4 | g/dL | 32-36 |
| RDW | 788-0 | % | 11.5-14.5 |
| Platelets | 777-3 | 10*3/uL | 150-400 |
| MPV | 32623-1 | fL | 7.5-11.5 |

Reference ranges shown in the table will come from the FHIR `referenceRange` field on each Observation, not hardcoded.

## UI Design

### Three Views

1. **Launch view** (`/`) — handles the SMART launch, shows a loading spinner during OAuth
2. **Error view** — displayed if launch fails (bad params, auth denied, network error)
3. **CBC Dashboard** — the main view after successful auth

### CBC Dashboard Layout

**Patient Banner** (top):
- Patient name, date of birth, MRN (from `Patient` resource)
- Compact single-line banner

**CBC Results Table**:
- Columns: Component | Value | Units | Reference Range | Flag
- Flag column shows H (high), L (low), or blank based on `interpretation` field from FHIR
- High values highlighted in red text, low in blue
- Sorted in the standard CBC report order (WBC, RBC, Hgb, Hct, MCV, MCH, MCHC, RDW, Plt, MPV)

**Trend Charts**:
- Small sparkline chart next to or below each component
- Shows the last 5-10 values over time
- Reference range displayed as a shaded band on the chart
- Uses Recharts `<LineChart>` with minimal chrome

### Responsive Behavior

- Desktop: table with inline sparklines in a rightmost column
- Mobile/narrow: sparklines stack below the table rows
- Epic's embedded browser is typically desktop-width, but handle narrow gracefully

## Configuration

### Environment Variables

| Variable | Purpose | Example |
|----------|---------|---------|
| `VITE_EPIC_CLIENT_ID` | Your App Orchard non-production client ID | `abc123-def456-...` |
| `VITE_EPIC_REDIRECT_URI` | OAuth redirect URI (must match App Orchard config) | `https://tomnahass.github.io/epic-fhir-cbc/` |

### Files

- **`.env.sandbox`** — committed to repo, pre-configured for Epic's open sandbox (client ID left blank with instructions)
- **`.env.local`** — git-ignored, user creates this with their actual client ID
- Vite loads `.env.local` automatically, overriding `.env.sandbox`

### App Orchard Configuration

In your App Orchard vendor services registration:
- **Application Audience**: Clinicians
- **SMART on FHIR Version**: R4
- **Grant Type**: Authorization Code (public client, no secret)
- **Redirect URI**: `https://tomnahass.github.io/epic-fhir-cbc/`
- **FHIR Scopes**: `launch`, `openid`, `fhirUser`, `patient/Patient.read`, `patient/Observation.read`
- **Sandbox FHIR Server**: `https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4`

## Project Structure

```
epic-fhir-cbc/
├── public/
│   └── launch.html          — standalone SMART launch page
├── src/
│   ├── main.tsx              — React entry point
│   ├── App.tsx               — top-level router (launch → callback → dashboard)
│   ├── components/
│   │   ├── PatientBanner.tsx  — patient demographics banner
│   │   ├── CBCTable.tsx       — results table with flags
│   │   ├── CBCTrend.tsx       — sparkline trend chart per component
│   │   ├── Loading.tsx        — loading spinner during auth
│   │   └── ErrorDisplay.tsx   — error state display
│   ├── lib/
│   │   ├── fhir.ts            — FHIR client setup + query helpers
│   │   ├── cbc.ts             — LOINC mappings, parsing, trend grouping
│   │   └── types.ts           — TypeScript types for CBC data
│   └── index.css              — Tailwind imports
├── .env.sandbox               — Epic sandbox config (committed)
├── .env.local                 — user's client ID (git-ignored)
├── .github/
│   └── workflows/
│       └── deploy.yml         — build + deploy to GitHub Pages
├── index.html                 — Vite entry HTML
├── vite.config.ts             — base path config for GH Pages
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── README.md                  — setup + deployment instructions
```

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Vite | 6.x | Build tool, dev server |
| React | 18.x | UI framework |
| TypeScript | 5.x | Type safety |
| fhirclient | 2.x | SMART on FHIR OAuth + FHIR API client |
| Tailwind CSS | 3.x | Utility-first styling |
| Recharts | 2.x | Sparkline trend charts |

## Deployment

### GitHub Actions Workflow

Trigger: push to `main` branch

Steps:
1. Checkout code
2. Install dependencies (`npm ci`)
3. Copy `.env.sandbox` to `.env` (provides defaults)
4. Build (`npx vite build`)
5. Deploy `dist/` to `gh-pages` branch using `peaceiris/actions-gh-pages`

### GitHub Pages Setup

1. In repo Settings > Pages, set source to `gh-pages` branch
2. The site will be available at `https://tomnahass.github.io/epic-fhir-cbc/`

### Sandbox Testing Workflow

1. Clone repo
2. Create `.env.local` with your `VITE_EPIC_CLIENT_ID` from App Orchard
3. Push to `main` to trigger deploy (or run `npm run build && npm run preview` locally)
4. Go to Epic's sandbox launch page: `https://fhir.epic.com/`
5. Enter your app's launch URL and test with a synthetic patient

## Security Considerations

- **No client secret** — public client flow, the client ID is visible in the browser. This is by design for SMART on FHIR public clients.
- **Access tokens** are held only in browser memory (via `fhirclient` session storage) and expire per Epic's token lifetime (typically 5 minutes).
- **No PHI stored** — all data is fetched on demand and exists only in the browser session.
- **CORS** — Epic's FHIR server must allow requests from the GitHub Pages domain. The sandbox supports this by default.
- **`.env.local`** is git-ignored to prevent accidentally committing client IDs.

## Scope Boundaries

**In scope:**
- SMART on FHIR EHR launch flow
- OAuth2 public client authentication
- Fetching CBC Observation resources
- Displaying results in a table with H/L flags
- Sparkline trend charts for each component
- GitHub Pages deployment with Actions

**Out of scope (for now):**
- Other lab panels (BMP, CMP, etc.)
- Write-back to Epic
- Backend server or proxy
- User preferences or settings persistence
- GitHub Enterprise deployment (deferred to later phase)
- Differential diagnosis or clinical decision support

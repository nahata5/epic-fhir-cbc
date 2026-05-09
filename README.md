# Epic SMART on FHIR CBC Viewer

A client-side React app that launches from Epic via SMART on FHIR and displays a patient's CBC (Complete Blood Count) results with trend charts.

## Quick Start

```bash
npm install
npm run dev
```

The dev server starts but the app requires a SMART launch context — it won't work by just opening `localhost` directly. See **Testing with Epic Sandbox** below.

## Configuration

### Where to put your Client ID

1. Copy `.env.sandbox` to `.env.local`:

```bash
cp .env.sandbox .env.local
```

2. Edit `.env.local` and replace `your-non-production-client-id-here` with your **non-production** client ID from App Orchard:

```bash
VITE_EPIC_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
VITE_EPIC_REDIRECT_URI=https://tomnahass.github.io/epic-fhir-cbc/
```

You get this client ID from your app registration at [fhir.epic.com/Developer/Apps](https://fhir.epic.com/Developer/Apps). Use the **Non-Production Client ID**, not the production one.

### App Orchard Registration Settings

In your App Orchard app registration, ensure these settings:

| Setting | Value |
|---------|-------|
| SMART on FHIR Version | R4 |
| Grant Type | Authorization Code |
| Application Type | Public Client (no secret) |
| Redirect URI | `https://tomnahass.github.io/epic-fhir-cbc/` |
| Scopes | `launch openid fhirUser patient/Patient.read patient/Observation.read` |

## Testing with Epic Sandbox

### Option 1: Deploy to GitHub Pages first (recommended)

1. Create a GitHub repo named `epic-fhir-cbc`
2. Add your non-production client ID as a repository secret:
   - Go to repo Settings → Secrets and variables → Actions
   - Add secret: `EPIC_CLIENT_ID` = your non-production client ID
3. Push to `main` — GitHub Actions will build and deploy automatically
4. Go to [fhir.epic.com](https://fhir.epic.com/) → Launch → enter your app URL:
   `https://tomnahass.github.io/epic-fhir-cbc/`
5. Select a test patient and launch

### Option 2: Test locally

1. Set up `.env.local` as described above (set redirect URI to `http://localhost:5173/epic-fhir-cbc/`)
2. Update your App Orchard redirect URI to match
3. Run `npm run dev`
4. Use the Epic sandbox launch page to launch against `http://localhost:5173/epic-fhir-cbc/`

## Deploying to GitHub Pages

Deployment is automatic via GitHub Actions on every push to `main`.

**First-time setup:**

1. Push code to a GitHub repo named `epic-fhir-cbc`
2. Go to repo Settings → Pages → Source: **GitHub Actions**
3. Add the `EPIC_CLIENT_ID` secret (Settings → Secrets → Actions)
4. Push to `main` to trigger the first deploy
5. Site will be live at `https://tomnahass.github.io/epic-fhir-cbc/`

## Deploying to GitHub Enterprise (later)

When moving to your org's GitHub Enterprise:

1. Update `base` in `vite.config.ts` to match the new repo path
2. Update `VITE_EPIC_REDIRECT_URI` in `.env.sandbox` to the new URL
3. Update the redirect URI in App Orchard
4. Use your **production** client ID for production Epic environments

## Tech Stack

- Vite + React + TypeScript
- [fhirclient](https://docs.smarthealthit.org/client-js/) — SMART on FHIR OAuth + FHIR API
- Tailwind CSS — styling
- Recharts — sparkline trend charts

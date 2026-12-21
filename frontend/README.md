# wiewarm.ch

A modern, server-rendered Next.js and React implementation of
[wiewarm.ch](https://www.wiewarm.ch/). It presents current water temperatures
and swimming-location details using the documented wiewarm REST API and
weather forecasts from MeteoSwiss Open Data.

## Local development

Requirements:

- Node.js 26 LTS recommended (minimum 22.13)
- npm

Install dependencies and start the development server:

```bash
npm install
npm run dev -- --port 3001
```

Open [http://localhost:3001/](http://localhost:3001/) in a browser.

## Login for pool staff (`/admin`)

Staff sign in with Bad-Id and PIN against `PUT /api/v1/login/{badid}/{pin}`. The
legacy API has no tokens, so the session cookie (httpOnly, AES-GCM encrypted)
holds the credentials needed for later write calls. Production requires a
`SESSION_SECRET` environment variable (a long random string); development uses a
fixed fallback. "Passwort ändern" uses `PUT /api/v1/login/password` and keeps the session
signed in with the new password.

## Temperature history

The "Temperaturverlauf" chart at the bottom of each location page uses
`GET /api/v1/bad/{badid}/timeseries` (daily averages, up to 90 days). The 90 days
are fetched once on the server; range (7–90 days) and pools are chosen in the
browser, defaulting to 30 days and the main pools. If the endpoint is not
available, the chart section is simply hidden.

Available checks:

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

## Font selection mode

The local font comparison tool is available at
[http://localhost:3001/?fontselect=true](http://localhost:3001/?fontselect=true).
It exists for evaluating alternatives and is not part of the normal interface.

## Typography decision

At its meeting of **07.10.2026**, the local Font Selection Committee selected
**Geist** as the official font for wiewarm.ch.

This decision may only be changed by a majority vote of the full council.

## Data source

Swimming-location data is fetched from the documented
[wiewarm REST API](https://www.wiewarm.ch/api/doc/index.html). 
Local weather forecasts use [MeteoSwiss Open Data](https://www.meteoschweiz.admin.ch/).

The legacy implementation is available in the
[wiewarm-website repository](https://github.com/wiewarm/wiewarm-website).

## AI agents

- `public/llms.txt` points language models to the public REST API, data
  downloads and the website's query parameters. Keep it in step with new
  endpoints or routes.
- The home page search form carries experimental
  [WebMCP](https://developer.chrome.com/docs/ai/webmcp/declarative-api)
  attributes (`toolname`, `tooldescription`, `toolparamdescription`), so
  browser agents can call it as a tool. Their TypeScript types live in
  `types/webmcp.d.ts`.

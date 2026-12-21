# Goal

Make a modern version of our www.wiewarm.ch website.

Keep the website fresh and professional with a summer vibe. Refer to the legacy implementation in `www_public/` for existing behaviour.

## Architecture

* Place reusable components in `components/`, shared logic and API clients in `lib/`, and reusable React hooks in `hooks/`.
* Prefer Server Components and server-side data fetching. Use Client Components (`'use client'`) when interactivity, React client-side hooks or browser APIs require them.
* Prefer local React state, derive values from existing state where possible, and use effects for synchronization with external systems.
* Keep JSX declarative and extract substantial reusable logic into `lib/`.

## Data sources

* Use only the documented wiewarm REST API at https://www.wiewarm.ch/api/doc/index.html for swimming-location data and updates.
* Local weather forecasts may use MeteoSwiss Open Data. Preserve the source attribution ("Quelle: MeteoSchweiz").
* Keep API clients and sensitive credentials on the server. Reuse the existing API clients in `lib/`.

## Accessibility and UI

* Use semantic HTML, accessible names, keyboard navigation and consistent landmarks.
* Reuse existing components, CSS variables and Tailwind styles. Extend them where needed.

## Quality checks

* Run npm commands from `frontend/`.
* Run `npm run build` before completing frontend code changes.
* Run `npm run lint` and relevant Vitest tests (`npm test`) for code changes. Report pre-existing failures.
* Add or update focused tests for changes to utility and API-client logic, including regression tests for bugs where practical.
* Keep `README.md` and this file current when architecture or workflow rules change.

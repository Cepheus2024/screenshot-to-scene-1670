# SenseFusion frontend

Build the uploaded “Signal Fieldbook” brief as a research-grade missing-sensor inspection tool, using the existing project framework and preserving the brief’s visual and product-truth requirements.

## What will be built
- Create a shared instrument-style shell with the warm mineral workspace, evergreen navigation, sensor identity/status language, compact technical metadata, and accessible navigation.
- Build `/overview`, `/failure-lab`, `/provenance`, `/recovery`, `/evaluation`, `/models`, and `/diagnostics`; make `/` open the Overview.
- Use the Flask API endpoints listed in the brief for drives, samples, sensor status, inference, runs, provenance, evaluation, models, and model administration. Keep results grounded in API responses; show honest disconnected, loading, empty, unsupported, and error states when data or endpoints are unavailable.
- Make sensor failure controls send only supported actions to the API, clearly label intentional failure injection as replay/simulation, and show before/after results only after an inference response.
- Keep evaluation charts and recovery/provenance views tied to returned records; label unsupported evaluation combinations “Not evaluated.”
- Ensure layouts work from desktop through mobile, provide keyboard/focus support and reduced-motion behavior, and add unique metadata to every content page.

## Technical approach
- The uploaded brief requests JavaScript, React Router, and CSS Modules, but this project is fixed to TanStack Start, TypeScript, and Tailwind. Keep the platform stack and implement the requested experience with its existing routing and semantic design tokens.
- Configure the Flask service URL through a non-secret public setting; if it is not supplied, the app remains visibly disconnected rather than fabricating data. Do not add a database or authentication unless the actual API contract requires it.
- Keep the implementation frontend-only; do not alter the Flask service or claim that backend capabilities exist when they cannot be confirmed.

## Validation
- Check every route’s main loading/empty/error behavior, navigation, responsive layout, and keyboard-accessible controls.
- Run the existing routing tests and verify the preview has no build/runtime errors. Validate real-data flows only if the Flask service is configured and reachable.

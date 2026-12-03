# INFERA platform-wide redesign

Apply the uploaded scientific mission-control direction across the existing app without changing its working API contract or demo sign-in flow.

## Experience changes
- Rebuild the landing page around “What happens when a sensor goes silent?” and “Intelligence beyond missing signals,” with the requested capability tags and no invented performance statistics.
- Replace the vehicle-centred constellation with a reusable multimodal network: an abstract intelligence core, configurable nodes, connected signal paths, explicit health labels, and interactive active/missing/degraded/stale/recovering demonstrations.
- Refine all seven console routes into a consistent dark scientific instrument: precise typography, restrained cyan/teal highlights, structured panels, clearer observed/inferred/uncertain categories, and compact technical metadata.
- Remove automotive-first language from global navigation and page framing while keeping road-scene evidence inside the relevant sample view.
- Preserve missions/XP as a light interactive layer without presenting them as scientific measurements.
- Update the demo login to the same product language and keep its no-validation routing behavior.

## Technical approach
- Keep TanStack Start, TypeScript, Tailwind v4, existing routes, selection state, and Flask endpoints.
- Extend the sensor map API with configurable modality descriptors and explicit visual states; keep modality identity separate from health state.
- Centralize the new palette and component styling in `src/styles.css`; retain accessible focus, mobile navigation, and reduced-motion behavior.
- Update page metadata and copy to match the selected branding answer; until then, leave product naming unchanged.
- Render measurements, uncertainty, inference, recovery, and model status only when returned by the service.

## Validation
- Add focused tests for sensor-state presentation and routing where useful.
- Run the existing tests and inspect build diagnostics.
- Browser-check the landing interaction, demo login, representative console pages, and mobile layout; real inference remains dependent on the unconfigured Flask service.

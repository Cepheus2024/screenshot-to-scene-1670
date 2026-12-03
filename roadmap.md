# SenseFusion build roadmap

- [x] Establish the platform-compatible API client, palette tokens, and persistent selection state.
- [x] Build the shared navigation shell and API-backed drive/sample/model context.
- [x] Implement Overview, Failure Lab, Provenance, Recovery, Evaluation, Models, and Diagnostics.
- [x] Use `{ requested_availability_mask: { rgb, thermal, lidar, radar, imu, gps } }` for inference; display only returned results.
- [x] Verify routes, tests, responsive preview, and current build/runtime diagnostics.
- [x] Apply the uploaded INFERA scientific mission-control redesign across landing, login, and all seven console routes.
- [x] Rename the full product and all page titles from SenseFusion to INFERA while retaining the official SenseFusion challenge label.
- [x] Replace the vehicle-centred map with a configurable, stateful multimodal intelligence network.
- [x] Verify the redesigned flows, responsive layouts, tests, and build diagnostics.
- [x] Add Dataset & Modality Profiles page and landing "potential applications" section.
- [ ] Connect real data: waits on the Flask service address (VITE_API_BASE_URL).

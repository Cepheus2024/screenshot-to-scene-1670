# SenseFusion build roadmap

- [x] Establish the platform-compatible API client, palette tokens, and persistent selection state.
- [x] Build the shared navigation shell and API-backed drive/sample/model context.
- [x] Implement Overview, Failure Lab, Provenance, Recovery, Evaluation, Models, and Diagnostics.
- [x] Use `{ requested_availability_mask: { rgb, thermal, lidar, radar, imu, gps } }` for inference; display only returned results.
- [x] Verify routes, tests, responsive preview, and current build/runtime diagnostics.
- [ ] Connect real data: waits on the Flask service address (VITE_API_BASE_URL).

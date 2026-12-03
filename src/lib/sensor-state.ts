export const SENSOR_VISUAL_STATES = [
  "healthy",
  "degraded",
  "missing",
  "stale",
  "malformed",
  "unsynced",
  "recovering",
  "unknown",
] as const;

export type SensorVisualState = (typeof SENSOR_VISUAL_STATES)[number];

export function normalizeSensorState(status: string | undefined): SensorVisualState {
  const value = (status ?? "").trim().toLowerCase();
  if (!value) return "unknown";
  if (value.includes("unsync") || value.includes("unsynchron")) return "unsynced";
  if (value.includes("malform") || value.includes("invalid")) return "malformed";
  if (value.includes("degrad") || value.includes("unreliable")) return "degraded";
  if (value.includes("stale") || value.includes("outdated")) return "stale";
  if (value.includes("recover") || value.includes("reconnect")) return "recovering";
  if (
    value.includes("missing") ||
    value.includes("unavailable") ||
    value.includes("offline") ||
    value.includes("lost") ||
    value === "off"
  ) {
    return "missing";
  }
  if (
    value.includes("healthy") ||
    value.includes("active") ||
    value === "ok" ||
    value === "online" ||
    value === "available" ||
    value === "on"
  ) {
    return "healthy";
  }
  return "unknown";
}

export const SENSOR_STATE_LABELS: Record<SensorVisualState, string> = {
  healthy: "Healthy",
  degraded: "Degraded",
  missing: "Missing",
  stale: "Stale",
  malformed: "Malformed",
  unsynced: "Unsynchronised",
  recovering: "Recovering",
  unknown: "Not reported",
};

const DEMONSTRATION_SEQUENCE: SensorVisualState[] = [
  "healthy",
  "degraded",
  "missing",
  "stale",
  "unsynced",
  "malformed",
  "recovering",
];

export function nextDemonstrationState(state: SensorVisualState): SensorVisualState {
  const index = DEMONSTRATION_SEQUENCE.indexOf(state);
  return DEMONSTRATION_SEQUENCE[(index + 1) % DEMONSTRATION_SEQUENCE.length] ?? "healthy";
}

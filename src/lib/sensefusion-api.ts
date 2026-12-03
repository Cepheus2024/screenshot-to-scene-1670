export const SENSOR_IDS = ["rgb", "thermal", "lidar", "radar", "imu", "gps"] as const;

export type SensorId = (typeof SENSOR_IDS)[number];

export const SENSOR_LABELS: Record<SensorId, string> = {
  rgb: "RGB",
  thermal: "Thermal",
  lidar: "LiDAR",
  radar: "Radar",
  imu: "IMU",
  gps: "GPS",
};

const apiBaseUrl = (import.meta.env["VITE_API_BASE_URL"] ?? "").replace(/\/+$/, "");

export const isApiConfigured = apiBaseUrl.length > 0;

export class SenseFusionApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "SenseFusionApiError";
    if (status !== undefined) this.status = status;
  }
}

type ApiRequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  signal?: AbortSignal;
};

export async function requestApiJson<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new SenseFusionApiError("The Flask service address is not configured.");
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 12_000);
  const abortRequest = () => controller.abort();
  options.signal?.addEventListener("abort", abortRequest, { once: true });
  if (options.signal?.aborted) abortRequest();

  const headers = new Headers({ Accept: "application/json" });
  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
    signal: controller.signal,
  };
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${apiBaseUrl}${path}`, init);
    const raw = await response.text();
    let payload: unknown = null;
    if (raw) {
      try {
        payload = JSON.parse(raw) as unknown;
      } catch {
        payload = raw;
      }
    }

    if (!response.ok) {
      const errorRecord = asRecord(payload);
      const detail = readString(errorRecord, ["detail", "message", "error"]);
      throw new SenseFusionApiError(
        detail ?? `The service returned HTTP ${response.status}.`,
        response.status,
      );
    }

    return payload as T;
  } catch (error) {
    if (timedOut) throw new SenseFusionApiError("The service request timed out.");
    if (error instanceof SenseFusionApiError) throw error;
    if (controller.signal.aborted) throw error;
    throw new SenseFusionApiError("The Flask service could not be reached.");
  } finally {
    window.clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", abortRequest);
  }
}

export function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function readString(
  record: Record<string, unknown>,
  keys: string[],
): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) return value;
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return undefined;
}

export function readArray(value: unknown, keys: string[] = []): unknown[] {
  if (Array.isArray(value)) return value;
  const record = asRecord(value);
  for (const key of keys) {
    const nested = record[key];
    if (Array.isArray(nested)) return nested;
  }
  return [];
}

export function displayValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value === null || value === undefined) return "Not reported";
  try {
    return JSON.stringify(value);
  } catch {
    return "Not reported";
  }
}
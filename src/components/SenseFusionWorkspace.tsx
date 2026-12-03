import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Box,
  ChartNoAxesCombined,
  ClipboardList,
  Database,
  Layers,
  Eye,
  FileSearch,
  Gauge,
  Menu,
  RefreshCw,
  Route,
  ShieldAlert,
  SlidersHorizontal,
  Waypoints,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { EvidenceBadge, evidenceKind } from "@/components/EvidenceBadge";
import { MissionTracker } from "@/components/MissionTracker";
import { ProductBrand } from "@/components/ProductBrand";
import { IntegrityMeter, SensorConstellation, type SensorNodeSpec } from "@/components/SensorConstellation";
import { useSenseFusionApi, type ApiResource } from "@/hooks/use-sensefusion-api";
import { useSenseFusionSelection } from "@/lib/sensefusion-context";
import {
  asRecord,
  displayValue,
  isApiConfigured,
  readArray,
  readString,
  requestApiJson,
  SENSOR_IDS,
  SENSOR_LABELS,
  type SensorId,
  SenseFusionApiError,
} from "@/lib/sensefusion-api";
import { normalizeSensorState } from "@/lib/sensor-state";

export type SenseFusionPageKey =
  | "overview"
  | "profiles"
  | "failure-lab"
  | "provenance"
  | "recovery"
  | "evaluation"
  | "models"
  | "diagnostics";

const PAGE_META: Record<
  SenseFusionPageKey,
  { title: string; subtitle: string; eyebrow: string; icon: LucideIcon }
> = {
  overview: {
    title: "Overview",
    subtitle: "Selected sample, stream reliability, and evidence-backed model output.",
    eyebrow: "Observatory / 01",
    icon: Eye,
  },
  profiles: {
    title: "Dataset & Modality Profiles",
    subtitle: "Configured datasets, their modality registry, and model compatibility as reported by the service.",
    eyebrow: "Configuration / 01b",
    icon: Database,
  },
  "failure-lab": {
    title: "Failure Laboratory",
    subtitle: "Test a requested sensor-availability mask against the service response.",
    eyebrow: "Adaptation bench / 02",
    icon: SlidersHorizontal,
  },
  provenance: {
    title: "Evidence & Provenance",
    subtitle: "Trace returned output fields to their recorded supporting streams.",
    eyebrow: "Evidence ledger / 03",
    icon: Waypoints,
  },
  recovery: {
    title: "Recovery Timeline",
    subtitle: "Review sensor state transitions recorded for the active run.",
    eyebrow: "State history / 04",
    icon: Route,
  },
  evaluation: {
    title: "Evaluation",
    subtitle: "Inspect stored metrics with their profile, split, and sample support.",
    eyebrow: "Measurement / 05",
    icon: ChartNoAxesCombined,
  },
  models: {
    title: "Model Library",
    subtitle: "Review configured artifacts and the model currently reported as active.",
    eyebrow: "Artifact register / 06",
    icon: Box,
  },
  diagnostics: {
    title: "Diagnostics",
    subtitle: "Inspect service readiness and the diagnostic details returned by Flask.",
    eyebrow: "Instrument check / 07",
    icon: Gauge,
  },
};

const NAV_ITEMS: ReadonlyArray<{ title: string; to: string; icon: LucideIcon }> = [
  { title: "Overview", to: "/overview", icon: Eye },
  { title: "Dataset & Modality Profiles", to: "/profiles", icon: Database },
  { title: "Failure Laboratory", to: "/failure-lab", icon: SlidersHorizontal },
  { title: "Evidence & Provenance", to: "/provenance", icon: Waypoints },
  { title: "Recovery Timeline", to: "/recovery", icon: Route },
  { title: "Evaluation", to: "/evaluation", icon: ChartNoAxesCombined },
  { title: "Model Library", to: "/models", icon: Box },
  { title: "Diagnostics", to: "/diagnostics", icon: Gauge },
];

type DriveSampleContext = {
  driveRows: unknown[];
  sampleRows: unknown[];
  sampleStatus: ApiResource<unknown>;
  activeModel: ApiResource<unknown>;
  health: ApiResource<unknown>;
  sample: Record<string, unknown> | null;
  run: ApiResource<unknown>;
  runId: string;
};

export function SenseFusionWorkspace({ page }: { page: SenseFusionPageKey }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const selection = useSenseFusionSelection();
  const location = useLocation();
  const driveResource = useSenseFusionApi<unknown>("/api/v1/drives");
  const samplePath = selection.driveId
    ? `/api/v1/samples?drive_id=${encodeURIComponent(selection.driveId)}`
    : null;
  const sampleResource = useSenseFusionApi<unknown>(samplePath);
  const health = useSenseFusionApi<unknown>("/api/v1/health");
  const activeModel = useSenseFusionApi<unknown>("/api/v1/models/active");
  const sampleStatus = useSenseFusionApi<unknown>(
    selection.sampleId
      ? `/api/v1/samples/${encodeURIComponent(selection.sampleId)}/sensor-status`
      : null,
  );
  const run = useSenseFusionApi<unknown>(
    selection.runId ? `/api/v1/runs/${encodeURIComponent(selection.runId)}` : null,
  );

  const driveRows = readArray(driveResource.data, ["drives", "items", "data"]);
  const sampleRows = readArray(sampleResource.data, ["samples", "items", "data"]);
  const sample = sampleRows
    .map(asRecord)
    .find((record) => getSampleId(record) === selection.sampleId) ?? null;
  const modelRecord = asRecord(activeModel.data);
  const model = asRecord(modelRecord["model"] ?? modelRecord["active_model"] ?? activeModel.data);
  const modelName =
    readString(model, ["artifact_name", "name", "model_name", "version", "id"]) ??
    (activeModel.data ? "Active model reported" : "No active model reported");

  const context: DriveSampleContext = {
    driveRows,
    sampleRows,
    sampleStatus,
    activeModel,
    health,
    sample,
    run,
    runId: selection.runId,
  };

  const pageInfo = PAGE_META[page];
  const PageIcon = pageInfo.icon;
  const statusLabel = !isApiConfigured
    ? "SERVICE NOT CONFIGURED"
    : health.error
      ? "SERVICE UNREACHABLE"
      : health.loading
        ? "CHECKING SERVICE"
        : health.data
          ? "SERVICE RESPONDING"
          : "AWAITING SERVICE";

  return (
    <div className="sf-shell">
      <aside className="sf-sidebar" data-open={mobileNavOpen}>
        <div className="sf-sidebar-top">
          <Link to="/" className="sf-brand-link" aria-label="INFERA landing page">
            <ProductBrand subtitle="Multimodal intelligence" />
          </Link>
          <Button
            className="sf-mobile-menu"
            variant="ghost"
            size="icon"
            title={mobileNavOpen ? "Close navigation" : "Open navigation"}
            aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>

        <div>
          <div className="sf-nav-label">Inspection</div>
          <nav className="sf-side-nav" aria-label="INFERA console pages">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className="sf-nav-link"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <Icon aria-hidden="true" size={16} />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <MissionTracker
          missions={[
            { id: "svc", label: "Connect the service", done: Boolean(health.data && !health.error), xp: 50 },
            { id: "drive", label: "Pick a drive", done: Boolean(selection.driveId), xp: 50 },
            { id: "sample", label: "Lock a sample", done: Boolean(selection.sampleId), xp: 100 },
            { id: "run", label: "Run a failure test", done: Boolean(selection.runId), xp: 150 },
            { id: "trace", label: "Open the evidence trail", done: Boolean(selection.runId) && location.pathname === "/provenance", xp: 150 },
          ]}
        />

        <div className="sf-side-foot">
          <span>SNH-AI-04 · SENSEFUSION</span>
          <span>DOMAIN-INDEPENDENT / MULTIMODAL</span>
        </div>
      </aside>

      <div className="sf-main">
        <header className="sf-topbar">
          <div className="sf-topbar-group">
            <div className="sf-topbar-context">
              <div className="sf-data-label">Demonstration drive / sample</div>
              <div className="sf-topbar-value">
                {selection.driveId || "No drive"} <span aria-hidden="true">/</span>{" "}
                {selection.sampleId || "No sample"}
              </div>
            </div>
            <div className="sf-topbar-context sf-topbar-model">
              <div className="sf-data-label">Model</div>
              <div className="sf-topbar-value">{modelName}</div>
            </div>
          </div>
          <div className="sf-topbar-status" aria-live="polite">
            <span
              className={`sf-status-light ${health.data && !health.error ? "is-connected" : ""}`}
              aria-hidden="true"
            />
            {statusLabel}
          </div>
        </header>

        <main className="sf-page">
          <section className="sf-selector-row" aria-label="Sample selection">
            <div className="sf-selector-field">
              <div className="sf-data-label mb-1.5">Drive</div>
              <Select
                value={selection.driveId || "none"}
                onValueChange={(value) => selection.setDriveId(value === "none" ? "" : value)}
                disabled={!isApiConfigured || driveResource.loading}
              >
                <SelectTrigger aria-label="Select a drive">
                  <SelectValue placeholder="Choose a drive" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No drive selected</SelectItem>
                  {driveRows.map((row, index) => {
                    const record = asRecord(row);
                    const id = getDriveId(record);
                    if (!id) return null;
                    return (
                      <SelectItem key={`${id}-${index}`} value={id}>
                        {readString(record, ["name", "label", "drive_id", "id"]) ?? id}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="sf-selector-field">
              <div className="sf-data-label mb-1.5">Sample</div>
              <Select
                value={selection.sampleId || "none"}
                onValueChange={(value) => selection.setSampleId(value === "none" ? "" : value)}
                disabled={!selection.driveId || sampleResource.loading || !isApiConfigured}
              >
                <SelectTrigger aria-label="Select a sample">
                  <SelectValue placeholder="Choose a sample" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No sample selected</SelectItem>
                  {sampleRows.map((row, index) => {
                    const record = asRecord(row);
                    const id = getSampleId(record);
                    if (!id) return null;
                    return (
                      <SelectItem key={`${id}-${index}`} value={id}>
                        {readString(record, ["frame_id", "sample_id", "timestamp", "id"]) ?? id}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </section>

          <div className="sf-page-heading">
            <div>
              <div className="sf-eyebrow">{pageInfo.eyebrow}</div>
              <h1 className="sf-title">{pageInfo.title}</h1>
              <p className="sf-description">{pageInfo.subtitle}</p>
            </div>
            <div className="sf-heading-icon" aria-hidden="true">
              <PageIcon size={20} />
            </div>
          </div>

          {!isApiConfigured ? (
            <div className="sf-connection-band" role="status">
              <AlertTriangle aria-hidden="true" size={17} />
              <div>
                <strong>Flask service is not connected.</strong> Actual samples, sensor states, and
                model outputs will appear only after a service address is configured.
              </div>
            </div>
          ) : health.error ? (
            <div className="sf-connection-band" role="alert">
              <AlertTriangle aria-hidden="true" size={17} />
              <div>
                <strong>Service check failed.</strong> {health.error}
              </div>
              <Button variant="ghost" size="sm" onClick={health.retry}>
                <RefreshCw aria-hidden="true" /> Retry
              </Button>
            </div>
          ) : null}

          {driveResource.error ? <ResourceError resource={driveResource} label="Drive list" /> : null}
          {sampleResource.error ? <ResourceError resource={sampleResource} label="Sample list" /> : null}

          <PageBody page={page} context={context} />
        </main>
      </div>
    </div>
  );
}

function PageBody({ page, context }: { page: SenseFusionPageKey; context: DriveSampleContext }) {
  switch (page) {
    case "overview":
      return <OverviewPage context={context} />;
    case "profiles":
      return <ProfilesPage context={context} />;
    case "failure-lab":
      return <FailureLabPage context={context} />;
    case "provenance":
      return <ProvenancePage context={context} />;
    case "recovery":
      return <RecoveryPage context={context} />;
    case "evaluation":
      return <EvaluationPage />;
    case "models":
      return <ModelsPage context={context} />;
    case "diagnostics":
      return <DiagnosticsPage context={context} />;
  }
}

function OverviewPage({ context }: { context: DriveSampleContext }) {
  const { sample, sampleStatus, run } = context;
  const [focusedSensor, setFocusedSensor] = useState<SensorId | null>(null);
  const sensorEntry = focusedSensor ? getSensorEntry(sampleStatus.data, focusedSensor) : null;
  const frameUrl = getFrameUrl(sample);
  const output = run.data ? readString(asRecord(run.data), ["prediction", "output", "result"]) : null;
  const overviewSensors: SensorNodeSpec[] = SENSOR_IDS.map((sensor) => {
    const status = readString(getSensorEntry(sampleStatus.data, sensor), ["status", "state", "health"]);
    return {
      id: sensor,
      label: SENSOR_LABELS[sensor],
      state: sampleStatus.loading || !sample ? "unknown" : normalizeSensorState(status),
      statusLabel: sampleStatus.loading ? "Checking" : sample ? status ?? "Not reported" : "No sample",
    };
  });

  return (
    <>
      <div className="sf-evidence-key" aria-label="Evidence classification key">
        <span><EvidenceBadge kind="observed" /> Direct sensor stream</span>
        <span><EvidenceBadge kind="inferred" /> Model-estimated output</span>
        <span><EvidenceBadge kind="uncertain" /> Uncertainty requires a returned value</span>
      </div>
      <section className="sf-section" aria-labelledby="sensor-rail-title">
        <div className="sf-section-heading">
          <h2 className="sf-section-title" id="sensor-rail-title">Sensor stream status</h2>
          <span className="sf-section-note">
            {sampleStatus.loading ? "CHECKING STREAMS" : sample ? "SAMPLE STATUS" : "NO SAMPLE"}
          </span>
        </div>
        <SensorConstellation
          sensors={overviewSensors}
          focused={focusedSensor}
          onNodeClick={(sensor) => {
            if (isSensorId(sensor)) setFocusedSensor(focusedSensor === sensor ? null : sensor);
          }}
          interactiveLabel={(sensor) => `Inspect ${sensor.toUpperCase()} status`}
        />
        <SensorRail
          data={sampleStatus.data}
          sampleSelected={Boolean(sample)}
          loading={sampleStatus.loading}
          onSelect={setFocusedSensor}
          focusedSensor={focusedSensor}
        />
        {focusedSensor && sensorEntry ? (
          <div className="sf-plain-row sf-sensor-detail" aria-live="polite">
            <div className="sf-data-label">{SENSOR_LABELS[focusedSensor]} detail</div>
            <div className="sf-data-value">
              <pre className="sf-json">{stringify(sensorEntry)}</pre>
            </div>
          </div>
        ) : null}
        {sampleStatus.error ? <ResourceError resource={sampleStatus} label="Sensor status" /> : null}
      </section>

      <div className="sf-overview-grid">
        <section aria-labelledby="scene-evidence-title">
          <div className="sf-section-heading">
            <h2 className="sf-section-title" id="scene-evidence-title">Scene evidence</h2>
            <span className="sf-section-note">
              {sample ? readString(sample, ["timestamp", "frame_timestamp"]) ?? "TIME NOT REPORTED" : "SAMPLE NOT SELECTED"}
            </span>
          </div>
          <SceneFrame sample={sample} frameUrl={frameUrl} />
          <div className="sf-evidence-strip">
            <span>Sample ID</span>
            <span className="sf-mono">{sample ? getSampleId(sample) ?? "Not reported" : "Not selected"}</span>
          </div>
        </section>

        <section aria-labelledby="scene-estimate-title">
          <div className="sf-section-heading">
            <h2 className="sf-section-title" id="scene-estimate-title">Scene estimate</h2>
            <span className="sf-section-note">MODEL OUTPUT</span>
          </div>
          <div className="sf-estimate">
            <div className="sf-estimate-state">
              <span className="sf-estimate-value">{run.loading ? "Retrieving run…" : output ?? "No returned estimate"}</span>
              <EvidenceBadge kind={run.data ? "inferred" : "unavailable"} label={run.data ? "Inferred output" : "Not returned"} />
            </div>
            <p className="sf-empty-copy">
              {run.error
                ? run.error
                : run.data
                  ? "Run details are shown only from the active service response."
                  : "No inference result is attached to this sample yet. Missing estimates are not treated as zero detections."}
            </p>
            {run.data ? <pre className="sf-json sf-json-light">{stringify(run.data)}</pre> : null}
            <div className="sf-alert-line">
              <ShieldAlert aria-hidden="true" size={16} />
              <span>Uncertainty and calibration are not reported until a run returns them.</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

const QUICK_MASKS: ReadonlyArray<{ label: string; off: SensorId[] }> = [
  { label: "RGB excluded", off: ["rgb"] },
  { label: "RGB + LiDAR excluded", off: ["rgb", "lidar"] },
  { label: "GPS excluded", off: ["gps"] },
  { label: "RGB + Thermal excluded", off: ["rgb", "thermal"] },
  { label: "Restore all", off: [] },
];

function SensorRail({
  data,
  sampleSelected,
  loading,
  onSelect,
  focusedSensor,
}: {
  data: unknown;
  sampleSelected: boolean;
  loading: boolean;
  onSelect: (sensor: SensorId | null) => void;
  focusedSensor: SensorId | null;
}) {
  return (
    <div className="sf-status-strip">
      {SENSOR_IDS.map((sensor) => {
        const entry = getSensorEntry(data, sensor);
        const status = readString(entry, ["status", "state", "health"]);
        const label = loading ? "Checking" : !sampleSelected ? "No sample" : status ?? "Not reported";
        const normalized = normalizeSensorState(status);
        const isFocused = focusedSensor === sensor;
        return (
          <Button
            key={sensor}
            variant="ghost"
            className="sf-status-item"
            aria-pressed={isFocused}
            onClick={() => onSelect(isFocused ? null : sensor)}
          >
            <span className="sf-sensor-mark" data-sensor={sensor} aria-hidden="true" />
            <span className="sf-status-text">
              <span className="sf-status-name">{SENSOR_LABELS[sensor]}</span>
              <span className="sf-status-state" data-state={normalized}>{label}</span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}

function SceneFrame({ sample, frameUrl }: { sample: Record<string, unknown> | null; frameUrl: string | null }) {
  const [failed, setFailed] = useState(false);
  const timestamp = sample ? readString(sample, ["timestamp", "frame_timestamp"]) : undefined;
  return (
    <div className="sf-evidence-frame">
      <div className="sf-evidence-topline">
        <EvidenceBadge kind="observed" label="Observed · RGB" />
        <span>{timestamp ?? "NO TIMESTAMP"}</span>
      </div>
      {frameUrl && !failed ? (
        <img
          className="sf-scene-image"
          src={frameUrl}
          alt={`RGB sensor frame${timestamp ? ` at ${timestamp}` : ""}`}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="sf-unavailable">
          <div className="sf-unavailable-mark"><Eye aria-hidden="true" size={16} /></div>
          <h3 className="sf-unavailable-title">{sample ? "RGB frame unavailable" : "No sample selected"}</h3>
          <p className="sf-unavailable-copy">
            {sample
              ? "No usable RGB frame was returned for this sample. The evidence area remains empty rather than showing a substitute image."
              : "Choose a drive and sample to inspect service-provided sensor evidence."}
          </p>
        </div>
      )}
      <div className="sf-evidence-footer">
        <span>{sample ? getSampleId(sample) ?? "SAMPLE ID NOT REPORTED" : "AWAITING SAMPLE"}</span>
        <span>FRAME SOURCE: SERVICE</span>
      </div>
    </div>
  );
}

function FailureLabPage({ context }: { context: DriveSampleContext }) {
  const { sample, sampleStatus } = context;
  const { setRunId } = useSenseFusionSelection();
  const [disabledSensors, setDisabledSensors] = useState<SensorId[]>([]);
  const [baseline, setBaseline] = useState<unknown>(null);
  const [modified, setModified] = useState<unknown>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const toggleSensor = (sensor: SensorId, available: boolean) => {
    setDisabledSensors((current) =>
      available ? current.filter((value) => value !== sensor) : [...current, sensor],
    );
    setBaseline(null);
    setModified(null);
    setRequestError(null);
  };

  const applyMask = (off: SensorId[]) => {
    setDisabledSensors(off);
    setBaseline(null);
    setModified(null);
    setRequestError(null);
  };

  const runComparison = async () => {
    if (!sample || !getSampleId(sample) || disabledSensors.length === 0 || running) return;
    setRunning(true);
    setBaseline(null);
    setModified(null);
    setRequestError(null);
    const sampleId = getSampleId(sample);
    if (!sampleId) {
      setRunning(false);
      return;
    }
    const endpoint = `/api/v1/inference/${encodeURIComponent(sampleId)}`;
    const fullMask = availabilityMask([]);
    const requestedMask = availabilityMask(disabledSensors);

    try {
      const baselineResponse = await requestApiJson<unknown>(endpoint, {
        method: "POST",
        body: { requested_availability_mask: fullMask },
      });
      setBaseline(baselineResponse);
      const modifiedResponse = await requestApiJson<unknown>(endpoint, {
        method: "POST",
        body: { requested_availability_mask: requestedMask },
      });
      setModified(modifiedResponse);
      const returnedRunId = findRunId(modifiedResponse);
      if (returnedRunId) setRunId(returnedRunId);
    } catch (error) {
      setRequestError(
        error instanceof SenseFusionApiError
          ? error.message
          : "Inference did not return a comparison.",
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <>
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Sensor rack</h2>
          <span className="sf-section-note">INTENTIONAL FAILURE INJECTION / REPLAY</span>
        </div>
        <div className="sf-hud-grid">
          <SensorConstellation
            sensors={SENSOR_IDS.map((sensor) => ({
              id: sensor,
              label: SENSOR_LABELS[sensor],
              state: disabledSensors.includes(sensor) ? "missing" : "healthy",
              statusLabel: disabledSensors.includes(sensor) ? "Requested off" : "Requested on",
            }))}
            offSensors={disabledSensors}
            onNodeClick={(sensor) => {
              if (isSensorId(sensor)) toggleSensor(sensor, disabledSensors.includes(sensor));
            }}
            interactiveLabel={(sensor, off) => `${off ? "Restore" : "Exclude"} ${sensor.toUpperCase()} for the requested replay`}
            legendNote="Requested replay availability only · not physical sensor health"
          />
          <div className="sf-hud-side">
            <IntegrityMeter armed={SENSOR_IDS.length - disabledSensors.length} total={SENSOR_IDS.length} />
            <p className="sf-hint">Tap a sensor on the map to knock it out of the requested replay. The meter shows your request, not a model result.</p>
            <div>
              <div className="sf-data-label mb-1.5">Quick masks</div>
              <div className="sf-chip-row">
                {QUICK_MASKS.map((preset) => (
                  <button key={preset.label} type="button" className="sf-chip" onClick={() => applyMask(preset.off)}>
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="sf-sensor-rack">
          {SENSOR_IDS.map((sensor) => {
            const disabled = disabledSensors.includes(sensor);
            const statusRecord = getSensorEntry(sampleStatus.data, sensor);
            const currentStatus = sample
              ? readString(statusRecord, ["status", "state", "health"]) ?? "Not reported"
              : "No sample selected";
            return (
              <div className="sf-sensor-module" data-disabled={disabled} key={sensor}>
                <div className="sf-sensor-module-head">
                  <div className="sf-sensor-module-name">
                    <span className="sf-sensor-mark" data-sensor={sensor} aria-hidden="true" />
                    {SENSOR_LABELS[sensor]}
                  </div>
                  <Switch
                    checked={!disabled}
                    onCheckedChange={(checked) => toggleSensor(sensor, checked)}
                    aria-label={`${disabled ? "Restore" : "Disable"} ${SENSOR_LABELS[sensor]} for this requested replay`}
                    disabled={!sample}
                  />
                </div>
                <div className="sf-sensor-module-state">SERVICE STATE · {currentStatus}</div>
                <div className="sf-sensor-module-state">
                  REQUESTED · {disabled ? "UNAVAILABLE" : "AVAILABLE"}
                </div>
              </div>
            );
          })}
        </div>
        <div className="sf-availability-draft">
          Requested mask: {SENSOR_IDS.map((sensor) => `${sensor.toUpperCase()} ${disabledSensors.includes(sensor) ? "OFF" : "ON"}`).join(" · ")}
          <span className="sf-inline-note"> This request does not represent a physical repair.</span>
        </div>
        <section className="sf-preset-row" aria-label="Supported degradation presets">
          <div className="sf-data-label">Degradation presets</div>
          <div className="sf-empty-panel">
            No supported degradation presets were declared by the service; none are enabled here.
          </div>
        </section>
        <div className="sf-action-row">
          <Button onClick={runComparison} disabled={!sample || disabledSensors.length === 0 || running || !isApiConfigured}>
            <Activity aria-hidden="true" />
            {running ? "Running comparison…" : "Run baseline + modified inference"}
          </Button>
          {!sample ? <span className="sf-section-note">SELECT A SAMPLE TO ENABLE INFERENCE</span> : null}
          {disabledSensors.length === 0 ? <span className="sf-section-note">NO SENSOR OUTAGE REQUESTED</span> : null}
        </div>
        {requestError ? <div className="sf-inline-error" role="alert">{requestError}</div> : null}
      </section>

      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Returned comparison</h2>
          <span className="sf-section-note">NO OPTIMISTIC RESULTS</span>
        </div>
        {baseline || modified ? (
          <div className="sf-comparison-grid" aria-live="polite">
            <ResponsePanel title="Baseline response" value={baseline} />
            <ResponsePanel title="Modified response" value={modified} />
          </div>
        ) : (
          <div className="sf-empty-panel">
            Baseline and modified outputs will appear only after the service returns them.
          </div>
        )}
      </section>
    </>
  );
}

function ProvenancePage({ context }: { context: DriveSampleContext }) {
  const provenance = useSenseFusionApi<unknown>(
    context.run.data && context.runId
      ? `/api/v1/provenance/${encodeURIComponent(context.runId)}`
      : null,
  );
  const rows = readArray(provenance.data, ["fields", "outputs", "provenance", "records", "items"]);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  return (
    <>
      <RunContextLine runId={context.runId} />
      {provenance.error ? <ResourceError resource={provenance} label="Provenance" /> : null}
      {provenance.loading ? <LoadingLine label="Loading provenance records…" /> : null}
      {!context.runId ? (
        <EmptyState icon={FileSearch} title="No inference run selected" detail="Run an inference in the Failure Laboratory to create a traceable result." />
      ) : !provenance.loading && !provenance.error && rows.length === 0 ? (
        <EmptyState icon={FileSearch} title="No provenance fields returned" detail="The selected run has no provenance records available from the service." />
      ) : null}

      {rows.length > 0 ? (
        <section className="sf-section">
          <div className="sf-section-heading">
            <h2 className="sf-section-title">Evidence ledger</h2>
            <span className="sf-section-note">{rows.length} RETURNED FIELDS</span>
          </div>
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Output field</th><th>Value</th><th>Status</th><th>Supporting streams</th><th>Uncertainty</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const record = asRecord(row);
                  const field = readString(record, ["field", "name", "output", "key"]) ?? `Field ${index + 1}`;
                  const state = readString(record, ["status", "provenance_status"]) ?? "Not reported";
                  const sources = getSources(record);
                  return (
                    <tr key={`${field}-${index}`}>
                      <td>
                        <Button variant="ghost" size="sm" onClick={() => setSelected(record)}>
                          {field}<ArrowUpRight aria-hidden="true" />
                        </Button>
                      </td>
                      <td>{displayValue(record["value"] ?? record["prediction"])}</td>
                      <td><EvidenceBadge kind={evidenceKind(state)} label={state} /></td>
                      <td>{sources.length ? sources.join(", ") : "Not reported"}</td>
                      <td>{displayValue(record["uncertainty"] ?? record["calibration_status"])}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="sf-section sf-relationship-list">
            <div className="sf-section-heading">
              <h3 className="sf-section-title">Evidence relationships</h3>
              <span className="sf-section-note">SOLID = OBSERVED · DASHED = INFERRED</span>
            </div>
            {rows.map((row, index) => {
              const record = asRecord(row);
              const state = (readString(record, ["status", "provenance_status"]) ?? "").toLowerCase();
              return (
                <div className="sf-graph-row" key={`graph-${index}`}>
                  <span className="sf-data-value">{readString(record, ["field", "name", "output", "key"]) ?? `Field ${index + 1}`}</span>
                  <span className="sf-connector" data-kind={state.includes("observ") ? "direct" : "inferred"} aria-hidden="true" />
                  <span className="sf-mono">{getSources(record).join(", ") || "No source reported"}</span>
                </div>
              );
            })}
          </div>
          {selected ? (
            <div className="sf-detail-panel" aria-live="polite">
              <div className="sf-section-heading">
                <h3 className="sf-section-title">Selected evidence record</h3>
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Close</Button>
              </div>
              <pre className="sf-json sf-json-light">{stringify(selected)}</pre>
            </div>
          ) : null}
        </section>
      ) : null}
    </>
  );
}

function RecoveryPage({ context }: { context: DriveSampleContext }) {
  const runRecord = asRecord(context.run.data);
  const events = readArray(context.run.data, ["recovery_events", "events", "timeline", "state_history"]);
  return (
    <>
      <RunContextLine runId={context.runId} />
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Sensor lifecycle</h2>
          <span className="sf-section-note">STATE SEQUENCE / NOT A LIVE ANIMATION</span>
        </div>
        <div className="sf-lifecycle" aria-label="Healthy, degraded or missing, recovering, healthy">
          <span>Healthy</span><span aria-hidden="true">→</span><span>Degraded / missing / stale</span>
          <span aria-hidden="true">→</span><span>Recovering</span><span aria-hidden="true">→</span><span>Healthy</span>
        </div>
        <div className="sf-plain-row">
          <div className="sf-data-label">Configured warm-up rule</div>
          <div className="sf-data-value">{displayValue(runRecord["warmup_rule"] ?? runRecord["recovery_rule"])}</div>
        </div>
      </section>
      {context.run.error ? <ResourceError resource={context.run} label="Run details" /> : null}
      {context.run.loading ? <LoadingLine label="Loading run events…" /> : null}
      {!context.runId ? (
        <EmptyState icon={Route} title="No run history selected" detail="Recovery intervals are shown only when the service returns events for an inference run." />
      ) : !context.run.loading && events.length === 0 ? (
        <EmptyState icon={Route} title="No recovery events returned" detail="This run contains no recorded recovery timeline. No recovery durations are inferred." />
      ) : null}
      {events.length > 0 ? (
        <section className="sf-section">
          <div className="sf-section-heading">
            <h2 className="sf-section-title">Recorded transitions</h2>
            <span className="sf-section-note">{events.length} SERVICE EVENTS</span>
          </div>
          <div className="sf-event-list">
            {events.map((event, index) => {
              const record = asRecord(event);
              const sensor = readString(record, ["sensor", "modality", "sensor_id"]);
              const state = readString(record, ["state", "status", "event"]);
              return (
                <div className="sf-event-item" key={`${sensor ?? "event"}-${index}`}>
                  <span className="sf-event-marker" aria-hidden="true" />
                  <span className="sf-event-time sf-mono">{readString(record, ["timestamp", "time", "at"]) ?? "TIME NOT REPORTED"}</span>
                  <span className="sf-event-sensor">{sensor ?? "Sensor not reported"}</span>
                  <span className="sf-event-state"><span className="sf-state-badge" data-state={normalizeSensorState(state)}>{state ?? "State not reported"}</span></span>
                  <span className="sf-event-note">{readString(record, ["detail", "reason", "message"]) ?? "No event detail returned."}</span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </>
  );
}

function EvaluationPage() {
  const evaluation = useSenseFusionApi<unknown>("/api/v1/evaluation");
  const rows = readArray(evaluation.data, ["metrics", "results", "profiles", "availability_groups", "records", "items"]);
  const evaluationRecord = asRecord(evaluation.data);
  const profile = readString(evaluationRecord, ["profile", "evaluation_profile", "name"]);
  const split = readString(evaluationRecord, ["split", "drive_id", "held_out_drive"]);
  const sampleCount = readString(evaluationRecord, ["sample_count", "n_samples", "count"]);

  return (
    <>
      {evaluation.error ? <ResourceError resource={evaluation} label="Evaluation" /> : null}
      {evaluation.loading ? <LoadingLine label="Loading stored evaluation metrics…" /> : null}
      <section className="sf-section sf-eval-summary" aria-label="Evaluation profile summary">
        <SummaryField label="Profile" value={profile ?? "Not reported"} />
        <SummaryField label="Split / drive" value={split ?? "Not reported"} />
        <SummaryField label="Sample count" value={sampleCount ?? "Not reported"} />
        <SummaryField label="Model version" value={readString(evaluationRecord, ["model_version", "artifact_version"]) ?? "Not reported"} />
      </section>

      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Availability groups</h2>
          <span className="sf-section-note">METRICS ONLY WHEN RETURNED</span>
        </div>
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead><tr><th>Evaluation profile</th><th>Metric</th><th>Value</th><th>Sample support</th><th>Evaluation state</th></tr></thead>
            <tbody>
              {EVALUATION_GROUPS.map((group) => {
                const match = rows.map(asRecord).find((row) => {
                  const label = (readString(row, ["availability_group", "profile", "name", "group"]) ?? "").toLowerCase();
                  return label.includes(group.match);
                });
                const metricKey = match ? findMetricKey(match) : undefined;
                return (
                  <tr key={group.label}>
                    <td>{group.label}</td>
                    <td>{metricKey ?? "Not reported"}</td>
                    <td>{match && metricKey ? displayValue(match[metricKey]) : "—"}</td>
                    <td>{match ? readString(match, ["sample_count", "n_samples", "support", "count"]) ?? "Not reported" : "—"}</td>
                    <td>{match && metricKey ? "Evaluated" : "Not evaluated"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {rows.length > 0 ? <EvaluationPlot rows={rows} /> : null}

      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Stored evaluation record</h2>
          <span className="sf-section-note">SOURCE RESPONSE</span>
        </div>
        {evaluation.data ? (
          <pre className="sf-json sf-json-light">{stringify(evaluation.data)}</pre>
        ) : (
          <div className="sf-empty-panel">
            {evaluation.error
              ? "The evaluation endpoint returned an error."
              : "Not evaluated — no stored evaluation record has been returned."}
          </div>
        )}
      </section>
    </>
  );
}

function ModelsPage({ context }: { context: DriveSampleContext }) {
  const models = useSenseFusionApi<unknown>("/api/v1/models");
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionPending, setActionPending] = useState(false);
  const modelRows = readArray(models.data, ["models", "artifacts", "items", "data"]);
  const permissionRecord = asRecord(asRecord(context.health.data)["permissions"]);
  const canManage =
    permissionRecord["can_manage_models"] === true ||
    permissionRecord["can_activate_models"] === true;

  const refreshModels = async () => {
    if (!canManage || actionPending) return;
    setActionPending(true);
    setActionMessage(null);
    try {
      await requestApiJson<unknown>("/api/v1/admin/models/refresh", { method: "POST" });
      models.retry();
      context.activeModel.retry();
      setActionMessage("Refresh request returned successfully.");
    } catch (error) {
      setActionMessage(error instanceof SenseFusionApiError ? error.message : "Refresh request failed.");
    } finally {
      setActionPending(false);
    }
  };

  const activateModel = async (record: Record<string, unknown>) => {
    const payload = asRecord(record["activation_payload"]);
    if (!canManage || actionPending || Object.keys(payload).length === 0) return;
    setActionPending(true);
    setActionMessage(null);
    try {
      await requestApiJson<unknown>("/api/v1/admin/models/activate", {
        method: "POST",
        body: payload,
      });
      models.retry();
      context.activeModel.retry();
      setActionMessage("Activation request returned successfully.");
    } catch (error) {
      setActionMessage(error instanceof SenseFusionApiError ? error.message : "Activation request failed.");
    } finally {
      setActionPending(false);
    }
  };

  return (
    <>
      {models.error ? <ResourceError resource={models} label="Model library" /> : null}
      {models.loading ? <LoadingLine label="Loading configured model artifacts…" /> : null}
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Active artifact</h2>
          <span className="sf-section-note">SERVICE-REPORTED</span>
        </div>
        <div className="sf-plain-section">
          <DataRow label="Active model" value={readString(asRecord(context.activeModel.data), ["artifact_name", "name", "model_name"]) ?? readString(asRecord(asRecord(context.activeModel.data)["model"]), ["artifact_name", "name", "version"]) ?? "Not reported"} />
          <DataRow label="Exact version" value={readString(asRecord(context.activeModel.data), ["version", "artifact_version"]) ?? "Not reported"} mono />
          <DataRow label="Supported profile" value={readString(asRecord(context.activeModel.data), ["modality_profile", "supported_modalities", "profile"]) ?? "Not reported"} />
          <DataRow label="Evaluation summary" value={readString(asRecord(context.activeModel.data), ["evaluation_summary", "summary"]) ?? "Not reported"} />
        </div>
      </section>
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Configured artifacts</h2>
          <Button variant="outline" onClick={refreshModels} disabled={!canManage || actionPending || !isApiConfigured}>
            <RefreshCw aria-hidden="true" /> Refresh configured alias
          </Button>
        </div>
        {!canManage ? (
          <div className="sf-connection-band">
            <ShieldAlert aria-hidden="true" size={17} />
            <span>Model administration is unavailable until the service confirms permission.</span>
          </div>
        ) : null}
        {modelRows.length ? (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead><tr><th>Artifact</th><th>Version</th><th>Alias</th><th>Profile</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {modelRows.map((row, index) => {
                  const record = asRecord(row);
                  const payload = asRecord(record["activation_payload"]);
                  const name = readString(record, ["artifact_name", "name", "id"]) ?? `Artifact ${index + 1}`;
                  const active = record["active"] === true || record["is_active"] === true;
                  return (
                    <tr key={`${name}-${index}`}>
                      <td>{name}</td>
                      <td className="sf-mono">{readString(record, ["version", "artifact_version"]) ?? "Not reported"}</td>
                      <td>{readString(record, ["alias", "tag"]) ?? "Not reported"}</td>
                      <td>{readString(record, ["modality_profile", "supported_modalities"]) ?? "Not reported"}</td>
                      <td>{active ? "Active" : "Available"}</td>
                      <td>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={!canManage || actionPending || active || Object.keys(payload).length === 0}
                          onClick={() => activateModel(record)}
                        >
                          Activate
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Database} title="No artifacts returned" detail="The model endpoint has not reported any configured artifact records." />
        )}
        {actionMessage ? <div className="sf-inline-note" role="status">{actionMessage}</div> : null}
      </section>
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Artifact source</h2>
        </div>
        <div className="sf-empty-panel">Model metadata is read from Flask. The browser does not connect to W&amp;B or store a W&amp;B key.</div>
      </section>
    </>
  );
}

function ProfilesPage({ context }: { context: DriveSampleContext }) {
  const datasets = useSenseFusionApi<unknown>("/api/v1/datasets");
  const datasetRows = readArray(datasets.data, ["datasets", "items", "data"]);
  const model = asRecord(asRecord(context.activeModel.data)["model"] ?? context.activeModel.data);
  const supported = readArray(model, ["supported_modalities", "modalities", "input_modalities"]).map(String);
  const required = readArray(model, ["required_modalities"]).map(String);
  const statusRecord = asRecord(context.sampleStatus.data);
  const statusMap = asRecord(statusRecord["sensors"] ?? statusRecord["sensor_status"] ?? statusRecord["status"]);
  const firstDataset = asRecord(datasetRows[0]);
  const declared = readArray(firstDataset, ["modalities", "modality_profile", "sensors"]);
  const registry = declared.length
    ? declared.map((entry) => {
        const r = asRecord(entry);
        return { id: typeof entry === "string" ? entry : readString(r, ["id", "modality", "name"]) ?? "unknown", record: r };
      })
    : Object.keys(statusMap).map((id) => ({ id, record: {} as Record<string, unknown> }));

  return (
    <>
      {datasets.error ? <ResourceError resource={datasets} label="Dataset registry" /> : null}
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Dataset registry</h2>
          <span className="sf-section-note">GET /API/V1/DATASETS</span>
        </div>
        {datasets.loading ? <LoadingLine label="Loading configured datasets…" /> : datasetRows.length ? (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead><tr><th>Dataset</th><th>Domain</th><th>Version</th><th>Drives / sequences</th><th>Status</th></tr></thead>
              <tbody>
                {datasetRows.map((row, index) => {
                  const r = asRecord(row);
                  return (
                    <tr key={index}>
                      <td>{readString(r, ["name", "dataset", "id"]) ?? `Dataset ${index + 1}`}</td>
                      <td>{readString(r, ["domain", "application", "context"]) ?? "Not reported"}</td>
                      <td className="sf-mono">{readString(r, ["version"]) ?? "Not reported"}</td>
                      <td>{readString(r, ["drive_count", "sequence_count", "drives"]) ?? (index === 0 ? String(context.driveRows.length || "Not reported") : "Not reported")}</td>
                      <td>{readString(r, ["status", "state"]) ?? "Not reported"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Database} title={isApiConfigured ? "No datasets reported" : "Service not configured"} detail="Only datasets the service actually configures are listed. Current demonstration domain: road-scene perception." />
        )}
      </section>

      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Modality registry</h2>
          <span className="sf-section-note">PROFILE IS SERVICE-DEFINED · READ-ONLY</span>
        </div>
        {registry.length ? (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead><tr><th>Modality</th><th>Sensor type</th><th>Format</th><th>Sample status</th><th>Active model support</th></tr></thead>
              <tbody>
                {registry.map(({ id, record }) => {
                  const status = displayValue(statusMap[id] ?? undefined);
                  const modelSupport = !supported.length ? "Not declared" : supported.includes(id) ? (required.includes(id) ? "Supported · required" : "Supported") : "Unsupported";
                  return (
                    <tr key={id}>
                      <td className="sf-mono">{readString(record, ["display_name", "label"]) ?? (isSensorId(id) ? SENSOR_LABELS[id] : id)}</td>
                      <td>{readString(record, ["sensor_type", "type"]) ?? "Not reported"}</td>
                      <td>{readString(record, ["format", "data_format"]) ?? "Not reported"}</td>
                      <td><span className="sf-state-badge" data-state={normalizeSensorState(typeof statusMap[id] === "string" ? (statusMap[id] as string) : undefined)}>{status}</span></td>
                      <td>{modelSupport}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Layers} title="No modality profile reported" detail="Modalities appear here once the service returns a dataset profile or a sample's sensor status. Nothing is assumed." />
        )}
      </section>

      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Model compatibility</h2>
          <span className="sf-section-note">FROM ACTIVE MODEL METADATA</span>
        </div>
        <div className="sf-plain-section">
          <DataRow label="Supported modalities" value={supported.length ? supported.join(", ") : "Not declared by the model"} mono />
          <DataRow label="Required modalities" value={required.length ? required.join(", ") : "Not declared"} mono />
          <DataRow label="Unsupported in profile" value={supported.length && registry.length ? registry.map((m) => m.id).filter((id) => !supported.includes(id)).join(", ") || "None" : "Cannot be determined"} mono />
          <DataRow label="Compatibility state" value={readString(model, ["compatibility", "profile_compatibility"]) ?? "Not reported"} />
        </div>
      </section>

      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Data integrity</h2>
          <span className="sf-section-note">RETURNED FIELDS ONLY</span>
        </div>
        <div className="sf-plain-section">
          {[
            ["Missing files", ["missing_files"]],
            ["Invalid samples", ["invalid_samples"]],
            ["Timestamp alignment", ["timestamp_alignment", "sync_status"]],
            ["Duplicate records", ["duplicate_records", "duplicates"]],
            ["Annotation availability", ["annotations", "annotation_availability"]],
            ["Eligible samples", ["eligible_samples", "sample_count"]],
            ["Splits", ["splits", "split"]],
          ].map(([label, keys]) => (
            <DataRow key={label as string} label={label as string} value={readString(firstDataset, keys as string[]) ?? "Not reported"} />
          ))}
        </div>
      </section>
    </>
  );
}

function DiagnosticsPage({ context }: { context: DriveSampleContext }) {
  const healthRecord = asRecord(context.health.data);
  const componentRows = readArray(context.health.data, ["components", "checks", "services"]);
  return (
    <>
      {context.health.error ? <ResourceError resource={context.health} label="Health check" /> : null}
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Service readiness</h2>
          <span className="sf-section-note">GET /API/V1/HEALTH</span>
        </div>
        <div className="sf-plain-section">
          <DataRow label="Service address" value={isApiConfigured ? "Configured (address hidden)" : "Not configured"} />
          <DataRow label="Health state" value={readString(healthRecord, ["status", "state", "health"]) ?? (context.health.loading ? "Checking" : "Not reported")} />
          <DataRow label="Model readiness" value={readString(healthRecord, ["model_status", "model_state", "model_ready"]) ?? "Not reported"} />
          <DataRow label="Build / service version" value={readString(healthRecord, ["version", "build", "service_version"]) ?? "Not reported"} mono />
        </div>
      </section>
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Component checks</h2>
          <span className="sf-section-note">RETURNED HEALTH DETAILS</span>
        </div>
        {componentRows.length ? (
          <div className="sf-table-wrap">
            <table className="sf-table">
              <thead><tr><th>Component</th><th>Status</th><th>Detail</th></tr></thead>
              <tbody>
                {componentRows.map((row, index) => {
                  const record = asRecord(row);
                  return (
                    <tr key={index}>
                      <td>{readString(record, ["name", "component", "id"]) ?? `Component ${index + 1}`}</td>
                      <td>{readString(record, ["status", "state", "health"]) ?? "Not reported"}</td>
                      <td>{readString(record, ["detail", "message", "reason"]) ?? "Not reported"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="sf-empty-panel">
            {context.health.loading ? "Waiting for health details…" : "No component checks were included in the health response."}
          </div>
        )}
      </section>
      <section className="sf-section">
        <div className="sf-section-heading">
          <h2 className="sf-section-title">Raw health response</h2>
          <span className="sf-section-note">UNMODIFIED SERVICE DATA</span>
        </div>
        {context.health.data ? <pre className="sf-json sf-json-light">{stringify(context.health.data)}</pre> : <div className="sf-empty-panel">No health response returned.</div>}
      </section>
    </>
  );
}

const EVALUATION_GROUPS = [
  { label: "Full core sensors", match: "full" },
  { label: "One core sensor missing", match: "one" },
  { label: "Paired sensor failure", match: "pair" },
  { label: "Six-stream subset", match: "six" },
];

function EvaluationPlot({ rows }: { rows: unknown[] }) {
  const plotted = rows
    .map((item) => {
      const record = asRecord(item);
      const value = findNumericMetric(record);
      return {
        label: readString(record, ["availability_group", "profile", "name", "group"]) ?? "Profile not reported",
        metric: findMetricKey(record) ?? "Metric",
        value,
      };
    })
    .filter((item): item is { label: string; metric: string; value: number } => item.value !== undefined);
  const maxValue = Math.max(...plotted.map((item) => Math.abs(item.value)), 0);

  if (plotted.length === 0 || maxValue === 0) return null;
  return (
    <section className="sf-section">
      <div className="sf-section-heading">
        <h2 className="sf-section-title">Returned metric comparison</h2>
        <span className="sf-section-note">RELATIVE BAR LENGTH / EXACT VALUE LABELLED</span>
      </div>
      <div className="sf-plot" role="img" aria-label="Relative comparison of numeric evaluation values returned by the service">
        {plotted.map((item, index) => (
          <div className="sf-plot-row" key={`${item.label}-${index}`}>
            <div className="sf-plot-label">{item.label}<span>{item.metric}</span></div>
            <div className="sf-plot-track"><div className="sf-plot-bar" style={{ width: `${Math.min(100, (Math.abs(item.value) / maxValue) * 100)}%` }} /></div>
            <div className="sf-plot-value sf-mono">{item.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SummaryField({ label, value }: { label: string; value: string }) {
  return (
    <div className="sf-summary-field">
      <div className="sf-data-label">{label}</div>
      <div className="sf-summary-value">{value}</div>
    </div>
  );
}

function DataRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="sf-plain-row">
      <div className="sf-data-label">{label}</div>
      <div className={`sf-data-value ${mono ? "sf-mono" : ""}`}>{value}</div>
    </div>
  );
}

function RunContextLine({ runId }: { runId: string }) {
  return (
    <div className="sf-connection-band">
      <ClipboardList aria-hidden="true" size={17} />
      <div>
        <strong>Active inference run:</strong> {runId || "None"}
      </div>
      {!runId ? (
        <Link to="/failure-lab" className="sf-inline-link">Open Failure Laboratory</Link>
      ) : null}
    </div>
  );
}

function ResourceError({ resource, label }: { resource: ApiResource<unknown>; label: string }) {
  return (
    <div className="sf-inline-error" role="alert">
      <AlertTriangle aria-hidden="true" size={16} />
      <span>{label}: {resource.error}</span>
      <Button variant="ghost" size="sm" onClick={resource.retry}>Retry</Button>
    </div>
  );
}

function LoadingLine({ label }: { label: string }) {
  return <div className="sf-loading-line" role="status"><Activity aria-hidden="true" size={15} />{label}</div>;
}

function EmptyState({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  return (
    <div className="sf-empty-state">
      <Icon aria-hidden="true" size={19} />
      <div><strong>{title}</strong><p>{detail}</p></div>
    </div>
  );
}

function ResponsePanel({ title, value }: { title: string; value: unknown }) {
  return (
    <section className="sf-response-panel">
      <div className="sf-section-heading"><h3 className="sf-section-title">{title}</h3></div>
      {value === null ? <div className="sf-empty-panel">No response returned.</div> : <pre className="sf-json sf-json-light">{stringify(value)}</pre>}
    </section>
  );
}

function isSensorId(value: string): value is SensorId {
  return (SENSOR_IDS as readonly string[]).includes(value);
}

function getDriveId(record: Record<string, unknown>): string | undefined {
  return readString(record, ["drive_id", "id", "name"]);
}

function getSampleId(record: Record<string, unknown>): string | undefined {
  return readString(record, ["sample_id", "frame_id", "id"]);
}

function getFrameUrl(sample: Record<string, unknown> | null): string | null {
  if (!sample) return null;
  const direct = readString(sample, ["rgb_url", "image_url", "frame_url", "preview_url"]);
  const rgbRecord = asRecord(sample["rgb"] ?? sample["rgb_frame"]);
  const nested = readString(rgbRecord, ["url", "image_url", "frame_url"]);
  const candidate = direct ?? nested;
  if (!candidate) return null;
  if (candidate.startsWith("/")) return candidate;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? candidate : null;
  } catch {
    return null;
  }
}

function getSensorEntry(data: unknown, sensor: SensorId): Record<string, unknown> {
  const root = asRecord(data);
  const collection = asRecord(root["sensors"] ?? root["streams"] ?? root["sensor_status"] ?? root["statuses"]);
  const direct = collection[sensor] ?? collection[sensor.toUpperCase()];
  if (direct !== undefined) return asRecord(direct);
  const entries = readArray(data, ["sensors", "streams", "sensor_status", "statuses"]);
  return (
    entries
      .map(asRecord)
      .find((record) => {
        const id = (readString(record, ["sensor", "sensor_id", "modality", "name"]) ?? "").toLowerCase();
        return id === sensor;
      }) ?? {}
  );
}

function getSources(record: Record<string, unknown>): string[] {
  const values = readArray(record, ["source_sensors", "contributing_sensors", "sources", "sensor_ids"]);
  if (values.length > 0) {
    return values.map((value) => {
      if (typeof value === "string") return value;
      return readString(asRecord(value), ["sensor", "sensor_id", "name", "modality"]) ?? displayValue(value);
    });
  }
  const source = readString(record, ["source_sensor", "sensor"]);
  return source ? [source] : [];
}

function findMetricKey(record: Record<string, unknown>): string | undefined {
  const known = ["map", "mAP", "accuracy", "f1", "precision", "recall", "ece", "brier", "nll", "latency_ms"];
  return known.find((key) => typeof record[key] === "number") ??
    Object.keys(record).find((key) => typeof record[key] === "number" && !["sample_count", "n_samples", "support", "count"].includes(key));
}

function findNumericMetric(record: Record<string, unknown>): number | undefined {
  const key = findMetricKey(record);
  const value = key ? record[key] : undefined;
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function availabilityMask(disabled: SensorId[]): Record<SensorId, boolean> {
  return Object.fromEntries(SENSOR_IDS.map((sensor) => [sensor, !disabled.includes(sensor)])) as Record<SensorId, boolean>;
}

function findRunId(value: unknown): string | undefined {
  const record = asRecord(value);
  const direct = readString(record, ["run_id", "id"]);
  if (direct) return direct;
  const nested = asRecord(record["run"] ?? record["metadata"]);
  return readString(nested, ["run_id", "id"]);
}

function stringify(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2) ?? displayValue(value);
  } catch {
    return displayValue(value);
  }
}
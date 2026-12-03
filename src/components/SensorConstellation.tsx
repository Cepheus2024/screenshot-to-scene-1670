import type { CSSProperties } from "react";
import {
  AlertTriangle,
  Camera,
  Check,
  CircleHelp,
  Clock3,
  Move3d,
  Radio,
  Radar,
  RefreshCw,
  Satellite,
  ScanLine,
  ShieldX,
  Thermometer,
  Unlink,
  X,
  type LucideIcon,
} from "lucide-react";

import { SENSOR_IDS, SENSOR_LABELS } from "@/lib/sensefusion-api";
import {
  SENSOR_STATE_LABELS,
  normalizeSensorState,
  type SensorVisualState,
} from "@/lib/sensor-state";

export type SensorNodeSpec = {
  id: string;
  label: string;
  color?: string;
  state?: SensorVisualState;
  statusLabel?: string;
};

const DEFAULT_SENSORS: SensorNodeSpec[] = SENSOR_IDS.map((id) => ({
  id,
  label: SENSOR_LABELS[id],
}));

const MODALITY_ICONS: Record<string, LucideIcon> = {
  rgb: Camera,
  thermal: Thermometer,
  lidar: ScanLine,
  radar: Radar,
  imu: Move3d,
  gps: Satellite,
};

const STATE_ICONS: Record<SensorVisualState, LucideIcon> = {
  healthy: Check,
  degraded: AlertTriangle,
  missing: X,
  stale: Clock3,
  malformed: ShieldX,
  unsynced: Unlink,
  recovering: RefreshCw,
  unknown: CircleHelp,
};

const FALLBACK_COLOURS = [
  "var(--sf-teal)",
  "var(--sf-blue)",
  "var(--sf-brass)",
  "var(--sf-sensor-imu)",
] as const;

const SIZE = 520;
const CENTRE = SIZE / 2;
const RADIUS = 183;

function polar(angleDeg: number, radius: number) {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CENTRE + radius * Math.cos(angle),
    y: CENTRE + radius * Math.sin(angle),
  };
}

function modalityColour(sensor: SensorNodeSpec, index: number): string {
  if (sensor.color) return sensor.color;
  if ((SENSOR_IDS as readonly string[]).includes(sensor.id)) {
    return `var(--sf-sensor-${sensor.id})`;
  }
  return FALLBACK_COLOURS[index % FALLBACK_COLOURS.length] ?? "var(--sf-teal)";
}

function hexagon(radius: number): string {
  return Array.from({ length: 6 }, (_, index) => {
    const point = polar(index * 60, radius);
    return `${index === 0 ? "M" : "L"}${point.x},${point.y}`;
  }).join(" ") + " Z";
}

export function SensorConstellation({
  sensors = DEFAULT_SENSORS,
  offSensors = [],
  focused,
  onNodeClick,
  statusLabels,
  interactiveLabel,
  interactive = true,
  showLegend = true,
  legendNote = "Node colour identifies modality · icon and text identify reported health",
}: {
  sensors?: SensorNodeSpec[];
  offSensors?: string[];
  focused?: string | null;
  onNodeClick?: (sensor: string) => void;
  statusLabels?: Record<string, string>;
  interactiveLabel?: (sensor: string, off: boolean) => string;
  interactive?: boolean;
  showLegend?: boolean;
  legendNote?: string;
}) {
  const nodes = sensors.map((sensor, index) => {
    const off = offSensors.includes(sensor.id);
    const state = sensor.state ?? (off ? "missing" : normalizeSensorState(statusLabels?.[sensor.id]));
    const point = polar((index * 360) / Math.max(sensors.length, 1), RADIUS);
    return {
      sensor,
      index,
      off,
      state,
      point,
      label: sensor.statusLabel ?? statusLabels?.[sensor.id] ?? SENSOR_STATE_LABELS[state],
    };
  });
  const legendStates = [...new Set(nodes.map((node) => node.state))];

  return (
    <div className="sf-network-wrap">
      <div className="sf-constellation">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="sf-constellation-svg"
          role="img"
          aria-label={`Multimodal intelligence network with ${sensors.length} configurable sensor nodes`}
        >
          <defs>
            <radialGradient id="sf-core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--sf-teal)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--sf-teal)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g className="sf-network-grid" aria-hidden="true">
            {[72, 128, RADIUS].map((radius) => (
              <circle key={radius} cx={CENTRE} cy={CENTRE} r={radius} className="sf-orbit" />
            ))}
            <line x1={CENTRE} y1={48} x2={CENTRE} y2={472} />
            <line x1={48} y1={CENTRE} x2={472} y2={CENTRE} />
            {Array.from({ length: 36 }, (_, index) => {
              const start = polar(index * 10, RADIUS + 7);
              const end = polar(index * 10, RADIUS + (index % 3 === 0 ? 16 : 11));
              return <line key={index} x1={start.x} y1={start.y} x2={end.x} y2={end.y} className="sf-network-tick" />;
            })}
          </g>

          <g aria-hidden="true">
            {nodes.map((node) => (
              <line
                key={node.sensor.id}
                x1={CENTRE}
                y1={CENTRE}
                x2={node.point.x}
                y2={node.point.y}
                className="sf-signal-path"
                data-state={node.state}
              />
            ))}
          </g>

          <circle cx={CENTRE} cy={CENTRE} r={104} fill="url(#sf-core-glow)" aria-hidden="true" />
          <g className="sf-intelligence-core" aria-hidden="true">
            <circle cx={CENTRE} cy={CENTRE} r={83} className="sf-core-arc" />
            <path d={hexagon(61)} className="sf-core-hex" />
            <path d={hexagon(43)} className="sf-core-hex sf-core-hex-inner" />
            <circle cx={CENTRE} cy={CENTRE} r={7} className="sf-core-dot" />
            <circle cx={CENTRE} cy={CENTRE - 43} r={3} className="sf-core-satellite" />
            <circle cx={CENTRE + 37} cy={CENTRE + 21} r={3} className="sf-core-satellite" />
            <circle cx={CENTRE - 37} cy={CENTRE + 21} r={3} className="sf-core-satellite" />
          </g>
          <text x={CENTRE} y={CENTRE + 24} className="sf-core-title" textAnchor="middle">ADAPTIVE</text>
          <text x={CENTRE} y={CENTRE + 38} className="sf-core-subtitle" textAnchor="middle">INTELLIGENCE CORE</text>
        </svg>

        {nodes.map((node) => {
          const ModalityIcon = MODALITY_ICONS[node.sensor.id] ?? Radio;
          const StateIcon = STATE_ICONS[node.state];
          const style = {
            left: `${(node.point.x / SIZE) * 100}%`,
            top: `${(node.point.y / SIZE) * 100}%`,
            "--c": modalityColour(node.sensor, node.index),
          } as CSSProperties;
          const content = (
            <>
              <span className="sf-node-top">
                <ModalityIcon size={14} aria-hidden="true" />
                <span className="sf-node-label">{node.sensor.label}</span>
              </span>
              <span className="sf-node-state">
                <StateIcon size={11} aria-hidden="true" />
                {node.label}
              </span>
            </>
          );
          const className = "sf-node";
          const key = node.sensor.id;
          const dataProps = {
            "data-sensor": node.sensor.id,
            "data-state": node.state,
            "data-off": node.off,
            "data-focus": focused === node.sensor.id,
          };

          return interactive ? (
            <button
              key={key}
              type="button"
              className={className}
              {...dataProps}
              style={style}
              aria-label={interactiveLabel?.(node.sensor.id, node.off) ?? `${node.sensor.label}: ${node.label}`}
              onClick={() => onNodeClick?.(node.sensor.id)}
            >
              {content}
            </button>
          ) : (
            <div key={key} className={className} {...dataProps} style={style}>
              {content}
            </div>
          );
        })}
      </div>

      {showLegend ? (
        <div className="sf-network-legend">
          <div className="sf-network-states" aria-label="States shown in the sensor network">
            {legendStates.map((state) => {
              const Icon = STATE_ICONS[state];
              return (
                <span key={state} className="sf-state-badge" data-state={state}>
                  <Icon size={11} aria-hidden="true" />
                  {SENSOR_STATE_LABELS[state]}
                </span>
              );
            })}
          </div>
          <p className="sf-network-note">{legendNote}</p>
        </div>
      ) : null}
    </div>
  );
}

export function IntegrityMeter({ armed, total }: { armed: number; total: number }) {
  const pct = total === 0 ? 0 : armed / total;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const tier = pct === 1 ? "ALL REQUESTED" : pct >= 0.66 ? "PARTIAL REQUEST" : pct >= 0.34 ? "LOW INPUT" : "NONE REQUESTED";
  return (
    <div className="sf-meter" data-tier={tier}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} className="sf-meter-track" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="sf-meter-fill"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct)}
        />
      </svg>
      <div className="sf-meter-center">
        <span className="sf-meter-value">{armed}/{total}</span>
        <span className="sf-meter-tier">{tier}</span>
      </div>
      <span className="sr-only">{armed} of {total} sensor streams requested available</span>
    </div>
  );
}

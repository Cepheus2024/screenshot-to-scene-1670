import { SENSOR_IDS, SENSOR_LABELS, type SensorId } from "@/lib/sensefusion-api";

/** Coverage geometry per sensor: centre angle (deg, 0 = vehicle front/up), half width, reach (0-1). */
const COVERAGE: Record<SensorId, { angle: number; spread: number; reach: number; ring?: boolean }> = {
  rgb: { angle: 0, spread: 28, reach: 0.95 },
  thermal: { angle: 0, spread: 18, reach: 0.72 },
  lidar: { angle: 0, spread: 180, reach: 0.8, ring: true },
  radar: { angle: 0, spread: 55, reach: 1 },
  imu: { angle: 0, spread: 180, reach: 0.22, ring: true },
  gps: { angle: 0, spread: 180, reach: 0.98, ring: true },
};

const NODE_ANGLE: Record<SensorId, number> = {
  rgb: -60,
  thermal: -20,
  radar: 20,
  lidar: 60,
  imu: 150,
  gps: 210,
};

const SIZE = 360;
const C = SIZE / 2;
const R = 150;

function polar(angleDeg: number, radius: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: C + radius * Math.cos(a), y: C + radius * Math.sin(a) };
}

function wedge(angle: number, spread: number, reach: number) {
  const r = R * reach;
  const a = polar(angle - spread, r);
  const b = polar(angle + spread, r);
  const large = spread * 2 > 180 ? 1 : 0;
  return `M ${C} ${C} L ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y} Z`;
}

export type ConstellationNodeState = "armed" | "off" | "focus";

export function SensorConstellation({
  offSensors,
  focused,
  onNodeClick,
  statusLabels,
  interactiveLabel,
}: {
  offSensors: SensorId[];
  focused?: SensorId | null;
  onNodeClick: (sensor: SensorId) => void;
  statusLabels?: Partial<Record<SensorId, string>>;
  interactiveLabel: (sensor: SensorId, off: boolean) => string;
}) {
  const armed = SENSOR_IDS.length - offSensors.length;
  return (
    <div className="sf-constellation">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="sf-constellation-svg" role="img" aria-label={`Sensor coverage map, ${armed} of ${SENSOR_IDS.length} streams requested`}>
        <defs>
          <radialGradient id="sf-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--sf-teal)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--sf-teal)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <circle key={f} cx={C} cy={C} r={R * f} className="sf-orbit" />
        ))}
        <line x1={C} y1={C - R} x2={C} y2={C + R} className="sf-orbit" />
        <line x1={C - R} y1={C} x2={C + R} y2={C} className="sf-orbit" />
        {SENSOR_IDS.map((sensor) => {
          const cov = COVERAGE[sensor];
          const off = offSensors.includes(sensor);
          const cls = `sf-coverage${off ? " is-off" : ""}${focused === sensor ? " is-focus" : ""}`;
          return cov.ring ? (
            <circle key={sensor} cx={C} cy={C} r={R * cov.reach} className={`${cls} is-ring`} data-sensor={sensor} />
          ) : (
            <path key={sensor} d={wedge(cov.angle, cov.spread, cov.reach)} className={cls} data-sensor={sensor} />
          );
        })}
        <g className="sf-sweep">
          <path d={wedge(0, 14, 1)} />
        </g>
        <circle cx={C} cy={C} r={46} fill="url(#sf-core)" />
        <rect x={C - 12} y={C - 22} width={24} height={44} rx={8} className="sf-vehicle" />
        <rect x={C - 8} y={C - 15} width={16} height={9} rx={2} className="sf-vehicle-glass" />
      </svg>
      {SENSOR_IDS.map((sensor) => {
        const off = offSensors.includes(sensor);
        const p = polar(NODE_ANGLE[sensor], R + 4);
        return (
          <button
            key={sensor}
            type="button"
            className="sf-node"
            data-sensor={sensor}
            data-off={off}
            data-focus={focused === sensor}
            aria-pressed={!off}
            aria-label={interactiveLabel(sensor, off)}
            style={{ left: `${(p.x / SIZE) * 100}%`, top: `${(p.y / SIZE) * 100}%` }}
            onClick={() => onNodeClick(sensor)}
          >
            <span className="sf-node-dot" aria-hidden="true" />
            <span className="sf-node-label">{SENSOR_LABELS[sensor]}</span>
            {statusLabels?.[sensor] ? <span className="sf-node-status">{statusLabels[sensor]}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function IntegrityMeter({ armed, total }: { armed: number; total: number }) {
  const pct = total === 0 ? 0 : armed / total;
  const r = 42;
  const circ = 2 * Math.PI * r;
  const tier = pct === 1 ? "FULL FUSION" : pct >= 0.66 ? "DEGRADED" : pct >= 0.34 ? "CRITICAL" : "BLACKOUT";
  return (
    <div className="sf-meter" data-tier={tier}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="sf-meter-track" />
        <circle cx="50" cy="50" r={r} className="sf-meter-fill" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} />
      </svg>
      <div className="sf-meter-center">
        <span className="sf-meter-value">{armed}/{total}</span>
        <span className="sf-meter-tier">{tier}</span>
      </div>
      <span className="sr-only">{armed} of {total} sensor streams requested available</span>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BrainCircuit,
  ChartNoAxesCombined,
  GitBranch,
  RefreshCw,
  ScanSearch,
} from "lucide-react";
import { useState } from "react";

import autoImg from "@/assets/app-auto.jpg.asset.json";
import healthImg from "@/assets/app-health.jpg.asset.json";
import iotImg from "@/assets/app-iot.jpg.asset.json";
import robotImg from "@/assets/app-robot.jpg.asset.json";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { ProductBrand } from "@/components/ProductBrand";
import { SensorConstellation } from "@/components/SensorConstellation";
import { CHALLENGE_LABEL, PRODUCT_TAGLINE } from "@/lib/product";
import { SENSOR_IDS, SENSOR_LABELS } from "@/lib/sensefusion-api";
import {
  SENSOR_STATE_LABELS,
  nextDemonstrationState,
  type SensorVisualState,
} from "@/lib/sensor-state";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "INFERA — Perception Beyond Sensor Failure" },
      { name: "description", content: "Adaptive multimodal intelligence for detecting sensor failure, estimating missing information, and inspecting uncertainty." },
      { property: "og:title", content: "INFERA — Perception Beyond Sensor Failure" },
      { property: "og:description", content: "Intelligence beyond missing signals. Inspect observed evidence separately from AI inference." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const CAPABILITIES = [
  { icon: ScanSearch, number: "01", title: "Detect", text: "Inspect missing, degraded, stale, malformed, and unsynchronised streams without turning absence into a zero reading." },
  { icon: GitBranch, number: "02", title: "Adapt", text: "Test changing modality availability and examine how the returned inference process responds to the remaining evidence." },
  { icon: BrainCircuit, number: "03", title: "Infer", text: "Keep model-estimated information explicitly separated from directly observed sensor evidence." },
  { icon: ChartNoAxesCombined, number: "04", title: "Quantify", text: "Inspect uncertainty and calibration only when the model and service actually report them." },
  { icon: RefreshCw, number: "05", title: "Recover", text: "Trace returned recovery events and model adaptation without implying recalibration that was not measured." },
] as const;

const APPLICATIONS = [
  { img: autoImg.url, title: "Autonomous systems", text: "Current demonstration and evaluation domain.", current: true },
  { img: robotImg.url, title: "Industrial robotics", text: "Potential future application.", current: false },
  { img: healthImg.url, title: "Healthcare monitoring", text: "Potential future application.", current: false },
  { img: iotImg.url, title: "IoT and smart infrastructure", text: "Potential future application.", current: false },
] as const;

const INITIAL_DEMO_STATES: Record<string, SensorVisualState> = {
  rgb: "healthy",
  thermal: "healthy",
  lidar: "degraded",
  radar: "recovering",
  imu: "stale",
  gps: "missing",
};

function Landing() {
  const [demoStates, setDemoStates] = useState(INITIAL_DEMO_STATES);
  const [selectedSensor, setSelectedSensor] = useState<string>("lidar");
  const selectedState = demoStates[selectedSensor] ?? "unknown";
  const demoSensors = SENSOR_IDS.map((id) => ({
    id,
    label: SENSOR_LABELS[id],
    state: demoStates[id] ?? "unknown",
  }));

  const changeSensor = (id: string) => {
    setSelectedSensor(id);
    setDemoStates((current) => ({
      ...current,
      [id]: nextDemonstrationState(current[id] ?? "unknown"),
    }));
  };

  return (
    <div className="sf-landing">
      <header className="sf-landing-nav">
        <ProductBrand subtitle={PRODUCT_TAGLINE} />
        <nav className="sf-landing-links" aria-label="Landing navigation">
          <a href="#capabilities">Capabilities</a>
          <Link to="/login" className="sf-btn-ghost">Sign in</Link>
        </nav>
      </header>

      <main>
        <section className="sf-landing-hero" aria-labelledby="landing-title">
          <div className="sf-landing-copyblock">
            <div className="sf-challenge-tag">{CHALLENGE_LABEL}</div>
            <h1 className="sf-landing-title" id="landing-title">
              <span>What happens when a sensor goes silent?</span>
              <span className="sf-landing-title-accent">Intelligence beyond missing signals.</span>
            </h1>
            <p className="sf-landing-copy">
              INFERA is an adaptive multimodal intelligence platform that detects sensor failures, evaluates the reliability of available signals, estimates missing information, and quantifies uncertainty — while keeping observed evidence separate from AI inference.
            </p>
            <div className="sf-capability-tags" aria-label="Platform capabilities">
              {CAPABILITIES.map((capability) => <span key={capability.title}>{capability.title}</span>)}
            </div>
            <div className="sf-landing-cta">
              <Link to="/login" className="sf-btn-primary">Launch Console <ArrowRight size={16} aria-hidden="true" /></Link>
              <a href="#capabilities" className="sf-btn-ghost">Explore Capabilities</a>
            </div>
            <p className="sf-landing-footnote">A configurable framework for multimodal systems — demonstrated with service-returned sensor data, never fabricated inference.</p>
          </div>

          <div className="sf-observatory-demo">
            <div className="sf-panel-topline">
              <span>MULTIMODAL NETWORK / INTERACTIVE</span>
              <span className="sf-demo-tag">LOCAL DEMONSTRATION</span>
            </div>
            <SensorConstellation
              sensors={demoSensors}
              onNodeClick={changeSensor}
              focused={selectedSensor}
              interactiveLabel={(id) => `Change the demonstrated state of ${SENSOR_LABELS[id as (typeof SENSOR_IDS)[number]] ?? id}`}
              legendNote="Select a node to cycle its simulated state · no live telemetry"
            />
            <div className="sf-demo-readout" aria-live="polite">
              <span className="sf-data-label">Selected modality</span>
              <strong>{SENSOR_LABELS[selectedSensor as (typeof SENSOR_IDS)[number]] ?? selectedSensor}</strong>
              <span className="sf-state-badge" data-state={selectedState}>{SENSOR_STATE_LABELS[selectedState]}</span>
            </div>
          </div>
        </section>

        <section id="capabilities" className="sf-capabilities-section" aria-labelledby="capabilities-title">
          <div className="sf-landing-section-heading">
            <span className="sf-eyebrow">One intelligence layer / changing evidence</span>
            <h2 id="capabilities-title">Built for the moment perception changes.</h2>
            <p>A domain-independent instrument for understanding what remains observable, what must be inferred, and how certain the model really is.</p>
          </div>
          <div className="sf-landing-features">
            {CAPABILITIES.map((capability) => (
              <article key={capability.title} className="sf-feature">
                <div className="sf-feature-top"><capability.icon size={19} aria-hidden="true" /><span>{capability.number}</span></div>
                <h3>{capability.title}</h3>
                <p>{capability.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="sf-applications-section" aria-labelledby="applications-title">
          <div className="sf-landing-section-heading">
            <span className="sf-eyebrow">Domain-independent framework</span>
            <h2 id="applications-title">One framework. Multiple potential applications.</h2>
          </div>
          <div className="sf-app-grid">
            {APPLICATIONS.map((app) => (
              <article key={app.title} className="sf-app-card">
                <img src={app.img} alt={app.title} loading="lazy" width={1586} height={992} />
                <h3>{app.title}</h3>
                <p>{app.text}</p>
                {app.current ? <span className="sf-app-current">Current implementation</span> : null}
              </article>
            ))}
          </div>
          <p className="sf-app-note">These are potential extensions, not domains currently validated by INFERA.</p>
        </section>

        <section className="sf-evidence-principles" aria-labelledby="evidence-title">
          <div className="sf-landing-section-heading">
            <span className="sf-eyebrow">Epistemic clarity by design</span>
            <h2 id="evidence-title">Evidence never wears an inference’s label.</h2>
          </div>
          <div className="sf-principle-grid">
            <article><EvidenceBadge kind="observed" /><p>Information directly available from an actual sensor stream, with its source and sample reference intact.</p></article>
            <article><EvidenceBadge kind="inferred" /><p>Information estimated by the model because evidence is missing or incomplete—not a sensor measurement.</p></article>
            <article><EvidenceBadge kind="uncertain" /><p>Uncertainty remains visible and distinct; unavailable or uncalibrated scores are never presented as calibrated confidence.</p></article>
          </div>
        </section>
      </main>

      <footer className="sf-landing-foot">
        <ProductBrand subtitle="Adaptive multimodal intelligence" />
        <span>{CHALLENGE_LABEL} · {PRODUCT_TAGLINE}</span>
      </footer>
    </div>
  );
}

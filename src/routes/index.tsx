import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Radar, ShieldCheck, SlidersHorizontal, Trophy, Waypoints } from "lucide-react";

import { SensorConstellation } from "@/components/SensorConstellation";
import { SENSOR_IDS, type SensorId } from "@/lib/sensefusion-api";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SenseFusion — Missing-sensor scene intelligence" },
      { name: "description", content: "Knock out sensors, replay road scenes, and trace every model estimate back to its evidence." },
      { property: "og:title", content: "SenseFusion — Missing-sensor scene intelligence" },
      { property: "og:description", content: "Knock out sensors, replay road scenes, and trace every model estimate back to its evidence." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: SlidersHorizontal, title: "Failure Laboratory", text: "Knock out cameras, LiDAR or GPS and replay the scene to see how the model copes." },
  { icon: Waypoints, title: "Evidence trail", text: "Every estimate links back to the sensor streams that actually supported it." },
  { icon: Radar, title: "Live sensor map", text: "An interactive coverage map shows which streams are armed, degraded or gone." },
  { icon: Trophy, title: "Missions & XP", text: "Level up as you inspect drives, run failure tests and audit results." },
];

function Landing() {
  const [off, setOff] = useState<SensorId[]>(["gps"]);
  return (
    <div className="sf-landing">
      <header className="sf-landing-nav">
        <div className="sf-brand-name">SenseFusion</div>
        <nav className="sf-landing-links">
          <a href="#features">Features</a>
          <Link to="/login" className="sf-btn-ghost">Sign in</Link>
        </nav>
      </header>

      <section className="sf-landing-hero">
        <div>
          <span className="sf-pill"><ShieldCheck size={14} aria-hidden="true" /> Research-grade · no invented data</span>
          <h1 className="sf-landing-title">What does your car see when a sensor goes dark?</h1>
          <p className="sf-landing-copy">
            SenseFusion is a mission control for multimodal road-scene models. Switch sensors off, replay the scene, and inspect exactly how confidence and evidence change.
          </p>
          <div className="sf-landing-cta">
            <Link to="/login" className="sf-btn-primary">Launch console <ArrowRight size={16} aria-hidden="true" /></Link>
            <a href="#features" className="sf-btn-ghost">Explore features</a>
          </div>
          <div className="sf-landing-stats">
            <div><strong>{SENSOR_IDS.length}</strong><span>sensor streams</span></div>
            <div><strong>7</strong><span>inspection views</span></div>
            <div><strong>0</strong><span>made-up readings</span></div>
          </div>
        </div>
        <div className="sf-landing-visual">
          <SensorConstellation
            offSensors={off}
            onNodeClick={(s) => setOff((c) => (c.includes(s) ? c.filter((x) => x !== s) : [...c, s]))}
            interactiveLabel={(s, isOff) => `${isOff ? "Restore" : "Knock out"} ${s}`}
          />
          <p className="sf-hint" style={{ textAlign: "center" }}>Try it — tap a sensor to knock it out.</p>
        </div>
      </section>

      <section id="features" className="sf-landing-features">
        {FEATURES.map((f) => (
          <article key={f.title} className="sf-feature">
            <f.icon size={20} aria-hidden="true" />
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </article>
        ))}
      </section>

      <footer className="sf-landing-foot">SenseFusion · Missing-sensor intelligence for road scenes</footer>
    </div>
  );
}

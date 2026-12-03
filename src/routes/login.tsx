import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Lock, Mail } from "lucide-react";

import { ProductBrand } from "@/components/ProductBrand";
import { SensorConstellation } from "@/components/SensorConstellation";
import { CHALLENGE_LABEL, PRODUCT_TAGLINE } from "@/lib/product";
import { SENSOR_IDS, SENSOR_LABELS } from "@/lib/sensefusion-api";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Demo Sign in — INFERA" },
      { name: "description", content: "Enter the INFERA multimodal intelligence observatory through the demo sign-in route." },
      { property: "og:title", content: "Demo Sign in — INFERA" },
      { property: "og:description", content: "Enter the INFERA multimodal intelligence observatory through the demo sign-in route." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

const DEMO_SENSORS = SENSOR_IDS.map((id) => ({
  id,
  label: SENSOR_LABELS[id],
  state: "healthy" as const,
  statusLabel: "Ready",
}));

function Login() {
  const navigate = useNavigate();
  return (
    <div className="sf-login">
      <div className="sf-login-art">
        <div className="sf-login-art-head">
          <span className="sf-challenge-tag">{CHALLENGE_LABEL}</span>
          <h2>One core. Changing evidence.</h2>
          <p>Inspect how multimodal intelligence responds when signals degrade, disappear, and return.</p>
        </div>
        <SensorConstellation sensors={DEMO_SENSORS} interactive={false} showLegend={false} />
        <p className="sf-login-quote">{PRODUCT_TAGLINE}</p>
      </div>
      <div className="sf-login-panel">
        <Link to="/" className="sf-brand-link" aria-label="Back to the INFERA landing page"><ProductBrand /></Link>
        <div className="sf-login-heading">
          <span className="sf-eyebrow">Demo console access</span>
          <h1 className="sf-login-title">Enter the observatory.</h1>
          <p className="sf-hint">Resume your inspection missions and evidence trails.</p>
        </div>
        <form
          className="sf-login-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void navigate({ to: "/overview" });
          }}
        >
          <label className="sf-field">
            <span>Email</span>
            <div><Mail size={16} aria-hidden="true" /><input type="text" name="email" autoComplete="email" placeholder="you@lab.ai" /></div>
          </label>
          <label className="sf-field">
            <span>Password</span>
            <div><Lock size={16} aria-hidden="true" /><input type="password" name="password" autoComplete="current-password" placeholder="••••••••" /></div>
          </label>
          <button type="submit" className="sf-btn-primary">Enter console <ArrowRight size={16} aria-hidden="true" /></button>
        </form>
        <p className="sf-demo-note">Demo access — no credentials are checked or stored.</p>
        <Link to="/" className="sf-back-link"><ArrowLeft size={14} aria-hidden="true" /> Back to platform overview</Link>
      </div>
    </div>
  );
}

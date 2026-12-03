import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock, Mail } from "lucide-react";

import { SensorConstellation } from "@/components/SensorConstellation";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — SenseFusion" },
      { name: "description", content: "Sign in to the SenseFusion sensor inspection console." },
      { property: "og:title", content: "Sign in — SenseFusion" },
      { property: "og:description", content: "Sign in to the SenseFusion sensor inspection console." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  return (
    <div className="sf-login">
      <div className="sf-login-art" aria-hidden="true">
        <SensorConstellation offSensors={[]} onNodeClick={() => {}} interactiveLabel={() => ""} />
        <p className="sf-login-quote">"Six senses. One scene. Zero guesswork."</p>
      </div>
      <div className="sf-login-panel">
        <Link to="/" className="sf-brand-name">SenseFusion</Link>
        <h1 className="sf-landing-title sf-login-title">Welcome back, operator</h1>
        <p className="sf-hint">Sign in to resume your missions.</p>
        <form
          className="sf-login-form"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ to: "/overview" });
          }}
        >
          <label className="sf-field">
            <span>Email</span>
            <div><Mail size={16} aria-hidden="true" /><input type="text" name="email" placeholder="you@lab.ai" /></div>
          </label>
          <label className="sf-field">
            <span>Password</span>
            <div><Lock size={16} aria-hidden="true" /><input type="password" name="password" placeholder="••••••••" /></div>
          </label>
          <button type="submit" className="sf-btn-primary">Enter console <ArrowRight size={16} aria-hidden="true" /></button>
        </form>
        <p className="sf-hint">Demo sign-in — any details will do.</p>
      </div>
    </div>
  );
}

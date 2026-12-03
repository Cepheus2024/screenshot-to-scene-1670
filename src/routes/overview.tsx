import { AlertCircle } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/overview")({
  head: () => ({
    meta: [
      { title: "Overview — SenseFusion Signal Fieldbook" },
      {
        name: "description",
        content: "Inspect the selected road-scene sample, sensor health, and evidence-backed estimates.",
      },
      { property: "og:title", content: "Overview — SenseFusion Signal Fieldbook" },
      {
        property: "og:description",
        content: "Inspect the selected road-scene sample, sensor health, and evidence-backed estimates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Overview() {
  return (
    <main className="sf-page">
      <header className="sf-page-heading">
        <div>
          <div className="sf-eyebrow">SenseFusion / Fieldbook / 01</div>
          <h1 className="sf-title">Overview</h1>
          <p className="sf-description">
            Scene estimates and sensor evidence will appear here when the service is connected.
          </p>
        </div>
      </header>
      <section className="sf-connection-band" aria-live="polite">
        <AlertCircle aria-hidden="true" size={18} />
        <div>
          <strong>Service not connected</strong>
          <div>
            No sample or model data is available. SenseFusion will not display invented sensor
            readings or scene estimates.
          </div>
        </div>
      </section>
    </main>
  );
}
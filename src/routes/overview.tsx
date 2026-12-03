import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/overview")({
  head: () => ({
    meta: [
      { title: "Overview — SenseFusion Signal Fieldbook" },
      { name: "description", content: "Inspect the selected road-scene sample, sensor health, and evidence-backed estimates." },
      { property: "og:title", content: "Overview — SenseFusion Signal Fieldbook" },
      { property: "og:description", content: "Inspect the selected road-scene sample, sensor health, and evidence-backed estimates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="overview" />;
}

import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/diagnostics")({
  head: () => ({
    meta: [
      { title: "Diagnostics — SenseFusion Signal Fieldbook" },
      { name: "description", content: "Inspect service readiness and diagnostic details returned by the service." },
      { property: "og:title", content: "Diagnostics — SenseFusion Signal Fieldbook" },
      { property: "og:description", content: "Inspect service readiness and diagnostic details returned by the service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="diagnostics" />;
}

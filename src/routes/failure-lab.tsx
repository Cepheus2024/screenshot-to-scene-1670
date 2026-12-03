import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/failure-lab")({
  head: () => ({
    meta: [
      { title: "Failure Laboratory — SenseFusion Signal Fieldbook" },
      { name: "description", content: "Test a requested sensor-availability mask against the inference service response." },
      { property: "og:title", content: "Failure Laboratory — SenseFusion Signal Fieldbook" },
      { property: "og:description", content: "Test a requested sensor-availability mask against the inference service response." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="failure-lab" />;
}

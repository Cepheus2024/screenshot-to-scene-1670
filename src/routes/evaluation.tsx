import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/evaluation")({
  head: () => ({
    meta: [
      { title: "Evaluation — SenseFusion Signal Fieldbook" },
      { name: "description", content: "Inspect stored metrics with their profile, split, and sample support." },
      { property: "og:title", content: "Evaluation — SenseFusion Signal Fieldbook" },
      { property: "og:description", content: "Inspect stored metrics with their profile, split, and sample support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="evaluation" />;
}

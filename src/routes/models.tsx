import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/models")({
  head: () => ({
    meta: [
      { title: "Model Library — SenseFusion Signal Fieldbook" },
      { name: "description", content: "Review configured model artifacts and the active model." },
      { property: "og:title", content: "Model Library — SenseFusion Signal Fieldbook" },
      { property: "og:description", content: "Review configured model artifacts and the active model." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="models" />;
}

import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/provenance")({
  head: () => ({
    meta: [
      { title: "Evidence & Provenance — SenseFusion Signal Fieldbook" },
      { name: "description", content: "Trace returned output fields to their recorded supporting sensor streams." },
      { property: "og:title", content: "Evidence & Provenance — SenseFusion Signal Fieldbook" },
      { property: "og:description", content: "Trace returned output fields to their recorded supporting sensor streams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="provenance" />;
}

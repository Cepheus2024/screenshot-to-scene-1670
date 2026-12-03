import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/recovery")({
  head: () => ({
    meta: [
      { title: "Recovery Timeline — INFERA" },
      { name: "description", content: "Review sensor state transitions recorded for the active run." },
      { property: "og:title", content: "Recovery Timeline — INFERA" },
      { property: "og:description", content: "Review sensor state transitions recorded for the active run." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="recovery" />;
}

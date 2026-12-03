import { createFileRoute } from "@tanstack/react-router";

import { SenseFusionWorkspace } from "@/components/SenseFusionWorkspace";

export const Route = createFileRoute("/profiles")({
  head: () => ({
    meta: [
      { title: "Dataset & Modality Profiles — INFERA" },
      { name: "description", content: "Configured datasets, modality registry, and model compatibility." },
      { property: "og:title", content: "Dataset & Modality Profiles — INFERA" },
      { property: "og:description", content: "Configured datasets, modality registry, and model compatibility." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <SenseFusionWorkspace page="profiles" />;
}

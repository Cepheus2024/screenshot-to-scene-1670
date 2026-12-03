import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/overview" });
  },
  head: () => ({
    meta: [
      { title: "SenseFusion Overview — Signal Fieldbook" },
      { name: "description", content: "Review the selected road-scene sample, sensor health, and evidence-backed estimates." },
      { property: "og:title", content: "SenseFusion Overview — Signal Fieldbook" },
      { property: "og:description", content: "Review the selected road-scene sample, sensor health, and evidence-backed estimates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

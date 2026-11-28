import { createFileRoute } from "@tanstack/react-router";

import { ConversationDesk } from "@/components/ConversationDesk";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Samvaad — Your friendly everyday companion" },
      { name: "description", content: "Talk, type, remember, and read together with Samvaad, a gentle local-first companion." },
      { property: "og:title", content: "Samvaad — Your friendly everyday companion" },
      { property: "og:description", content: "Talk, type, remember, and read together with Samvaad." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return <ConversationDesk compact />;
}
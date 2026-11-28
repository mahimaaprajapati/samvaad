import { createFileRoute } from "@tanstack/react-router";

import { ConversationDesk } from "@/components/ConversationDesk";

export const Route = createFileRoute("/conversations")({
  head: () => ({
    meta: [
      { title: "Baatcheet — Samvaad" },
      { name: "description", content: "Continue a gentle, multilingual conversation with Samvaad." },
      { property: "og:title", content: "Baatcheet — Samvaad" },
      { property: "og:description", content: "A patient place to talk with Samvaad in Hindi, Hinglish, or English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConversationsPage,
});

function ConversationsPage() {
  return <ConversationDesk />;
}
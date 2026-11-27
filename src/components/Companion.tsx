import { Button } from "@/components/ui/button";

export type CompanionMood = "idle" | "greeting" | "listening" | "thinking" | "speaking" | "error";

const moodLabel: Record<CompanionMood, string> = {
  idle: "Tap to talk with Samvaad",
  greeting: "Samvaad is happy to see you",
  listening: "Samvaad is listening",
  thinking: "Samvaad is thinking",
  speaking: "Samvaad is speaking",
  error: "Samvaad is ready to try again",
};

export function Companion({ mood = "idle", onClick }: { mood?: CompanionMood; onClick: () => void }) {
  const animatedMood = mood === "listening" || mood === "thinking" || mood === "speaking" ? mood : "idle";

  return (
    <Button
      type="button"
      variant="ghost"
      className="companion-button relative grid place-items-center focus-visible:ring-4"
      aria-label={moodLabel[mood]}
      onClick={onClick}
    >
      <span className="companion-orbit" aria-hidden="true" />
      {mood === "listening" && (
        <span className="pointer-events-none absolute inset-0" aria-hidden="true">
          <span className="companion-wave absolute inset-0 rounded-full" />
          <span className="companion-wave absolute inset-0 rounded-full" />
          <span className="companion-wave absolute inset-0 rounded-full" />
        </span>
      )}
      <svg
        className={`companion-figure is-${animatedMood}`}
        viewBox="0 0 240 240"
        role="img"
        aria-label="A smiling sage-green companion with big kind eyes"
      >
        <ellipse className="companion-detail" cx="120" cy="209" rx="54" ry="10" opacity="0.16" />
        <path className="companion-body" d="M120 29c-46 0-78 35-78 84 0 46 27 79 78 90 51-11 78-44 78-90 0-49-32-84-78-84Z" />
        <path className="companion-face" d="M120 51c-34 0-56 26-56 61 0 30 18 52 56 60 38-8 56-30 56-60 0-35-22-61-56-61Z" />
        <ellipse className="companion-cheek" cx="82" cy="127" rx="12" ry="7" opacity="0.72" />
        <ellipse className="companion-cheek" cx="158" cy="127" rx="12" ry="7" opacity="0.72" />
        <ellipse className="companion-detail" cx="98" cy="106" rx="5.5" ry="8" />
        <ellipse className="companion-detail" cx="142" cy="106" rx="5.5" ry="8" />
        <circle className="companion-face" cx="99.5" cy="103" r="1.7" />
        <circle className="companion-face" cx="143.5" cy="103" r="1.7" />
        <path d="M106 131c8 11 20 11 28 0" fill="none" stroke="var(--teal)" strokeLinecap="round" strokeWidth="3.5" />
        <path className="companion-body" d="M58 157c-15 0-24 13-21 27 3 12 13 18 28 16l12-5-8-28-11-10Zm124 0c15 0 24 13 21 27-3 12-13 18-28 16l-12-5 8-28 11-10Z" />
        <circle className="companion-cheek" cx="120" cy="38" r="7" />
      </svg>
      {mood === "thinking" && <span className="absolute right-[20%] top-[15%] text-lg text-teal" aria-hidden="true">•••</span>}
    </Button>
  );
}
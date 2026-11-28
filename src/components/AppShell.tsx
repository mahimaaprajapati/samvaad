import { useLocation, Link } from "@tanstack/react-router";
import { Heart, Home, MessageCircle, Settings2, ShieldCheck, AlarmClock } from "lucide-react";
import type { ReactNode } from "react";

const navigation = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/conversations", label: "Baatcheet", Icon: MessageCircle },
  { to: "/reminders", label: "Yaad-dihani", Icon: AlarmClock },
  { to: "/preferences", label: "Meri pasand", Icon: Settings2 },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground md:pb-8">
      <header className="border-b border-border/70 bg-background/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-7">
          <Link to="/" className="flex min-w-0 items-center gap-3 text-foreground no-underline" aria-label="Samvaad home">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage text-foreground">
              <Heart className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xl font-bold leading-tight">SAMVAAD</span>
              <span className="block text-xs text-muted-foreground">Just speak. We’ll understand!</span>
            </span>
          </Link>
          <span className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            <ShieldCheck className="size-4 text-teal" aria-hidden="true" />
            Aapki baat is device par rehti hai
          </span>
        </div>
      </header>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 py-2 backdrop-blur md:static md:mx-auto md:mt-3 md:max-w-6xl md:border-0 md:bg-transparent md:px-7 md:py-0">
        <div className="mx-auto grid max-w-6xl grid-cols-4 gap-1 md:flex md:justify-center md:gap-3">
          {navigation.map(({ to, label, Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium transition-colors md:min-h-11 md:flex-row md:gap-2 md:px-4 md:text-sm ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-5 sm:px-7 md:pt-8">{children}</div>
    </div>
  );
}
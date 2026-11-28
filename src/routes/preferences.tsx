import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Heart, ShieldCheck, UserRound, Volume2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSamvaad } from "@/context/SamvaadContext";
import { ContactSchema, type Language } from "@/lib/samvaad";

export const Route = createFileRoute("/preferences")({
  head: () => ({
    meta: [
      { title: "Meri pasand — Samvaad" },
      { name: "description", content: "Choose how Samvaad speaks with you and review information saved on this device." },
      { property: "og:title", content: "Meri pasand — Samvaad" },
      { property: "og:description", content: "Set your language, reading preferences, and trusted contact." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PreferencesPage,
});

const topics = ["Parivaar", "Bhajan", "Kahani", "Bagwani", "Samachar"];

function PreferencesPage() {
  const { preferences, updatePreferences, trustedContact, saveTrustedContact, clearPersonalMemory } = useSamvaad();
  const [feedback, setFeedback] = useState("");
  const [contactName, setContactName] = useState(trustedContact?.name ?? "");
  const [contactPhone, setContactPhone] = useState(trustedContact?.phone ?? "");
  const [clearOpen, setClearOpen] = useState(false);
  const [contactAction, setContactAction] = useState<"call" | "message" | null>(null);

  const setPreference = <K extends keyof typeof preferences>(key: K, value: (typeof preferences)[K]) => {
    updatePreferences({ ...preferences, [key]: value });
    setFeedback("");
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(preferences.consent
      ? "Aapki pasand is browser mein save ho gayi hai."
      : "Yeh badlav abhi sirf is khuli hui screen tak rahenge. Save karne ke liye neeche apni razaamandi dein.");
  };

  const handleContactSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = ContactSchema.safeParse({ name: contactName.trim(), phone: contactPhone.trim() });
    if (!result.success) {
      setFeedback("Naam aur sahi phone number likhkar dobara koshish karein.");
      return;
    }
    saveTrustedContact(result.data);
    setFeedback("Trusted contact aapki marzi se is browser mein save ho gaya hai.");
  };

  const confirmClear = () => {
    clearPersonalMemory();
    setContactName("");
    setContactPhone("");
    setClearOpen(false);
    setFeedback("Aapki pasand aur trusted contact saaf kar diye gaye hain.");
  };

  return (
    <main className="space-y-8">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase text-teal"><Heart className="size-4" aria-hidden="true" /> Aapki apni jagah</p>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Meri pasand</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">Samvaad ko batayein ki aapko kaise baat karna pasand hai.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
        <form onSubmit={handleSave} className="space-y-6 rounded-lg border border-border bg-card p-5 sm:p-6">
          <section className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lavender/55 text-foreground"><Volume2 className="size-5" aria-hidden="true" /></span>
              <div><h2 className="text-xl font-semibold">Baat karne ka tareeqa</h2><p className="text-sm text-muted-foreground">Aap jab chahein ise badal sakte hain.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="preferred-language" className="font-medium">Meri bhasha</label>
                <select id="preferred-language" value={preferences.language} onChange={(event) => setPreference("language", event.target.value as Language)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                  <option value="hi">हिंदी</option><option value="hinglish">Hinglish</option><option value="en">English</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="preferred-name" className="font-medium">Mujhe kis naam se bulayein?</label>
                <Input id="preferred-name" value={preferences.preferredName} onChange={(event) => setPreference("preferredName", event.target.value)} placeholder="Jaise: Asha ji" maxLength={48} />
              </div>
              <div className="space-y-2">
                <label htmlFor="response-style" className="font-medium">Jawab kaise dein?</label>
                <select id="response-style" value={preferences.responseStyle} onChange={(event) => setPreference("responseStyle", event.target.value as typeof preferences.responseStyle)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                  <option value="gentle">Aaram se samjhaayein</option><option value="brief">Chhota jawab</option><option value="detailed">Thoda vistaar se</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="reminder-style" className="font-medium">Kaunsi yaad-dihani?</label>
                <select id="reminder-style" value={preferences.reminderPreference} onChange={(event) => setPreference("reminderPreference", event.target.value as typeof preferences.reminderPreference)} className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                  <option value="all">Sabhi</option><option value="medicine">Dawa ki</option><option value="important">Zaroori baatein</option>
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-3 border-t border-border pt-5">
            <h2 className="text-lg font-semibold">Mujhe yeh pasand hai</h2>
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => {
                const checked = preferences.favoriteTopics.includes(topic);
                return (
                  <label key={topic} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${checked ? "border-teal bg-sage/40 text-foreground" : "border-border bg-background text-muted-foreground"}`}>
                    <input type="checkbox" checked={checked} className="size-4 accent-teal" onChange={(event) => setPreference("favoriteTopics", event.target.checked ? [...preferences.favoriteTopics, topic] : preferences.favoriteTopics.filter((item) => item !== topic))} />
                    {topic}
                  </label>
                );
              })}
            </div>
          </section>

          <section className="space-y-3 border-t border-border pt-5">
            <h2 className="text-lg font-semibold">Padhna aur dekhna</h2>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md bg-muted/50 px-3 py-2">
              <input type="checkbox" checked={preferences.largeText} className="size-5 accent-teal" onChange={(event) => setPreference("largeText", event.target.checked)} />
              <span><span className="block font-medium">Bade akshar</span><span className="block text-sm text-muted-foreground">Screen par likha hua aur bada dikhayein</span></span>
            </label>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md bg-muted/50 px-3 py-2">
              <input type="checkbox" checked={preferences.highContrast} className="size-5 accent-teal" onChange={(event) => setPreference("highContrast", event.target.checked)} />
              <span><span className="block font-medium">Zyada saaf rang</span><span className="block text-sm text-muted-foreground">Text aur pichhle rang ka farq badhayein</span></span>
            </label>
          </section>

          <section className="space-y-3 border-t border-border pt-5">
            <h2 className="text-lg font-semibold">Aapki razaamandi</h2>
            <label className="flex cursor-pointer items-start gap-3 rounded-md bg-sage/25 p-3">
              <input type="checkbox" checked={preferences.consent} className="mt-1 size-5 accent-teal" onChange={(event) => setPreference("consent", event.target.checked)} />
              <span className="leading-relaxed"><span className="font-medium">Meri pasand is device par save karein.</span><span className="block text-sm text-muted-foreground">Bhasha, naam aur pasandida baatein save hongi. Razaamandi kabhi bhi wapas le sakte hain.</span></span>
            </label>
            <Button type="submit" className="min-h-11">Meri pasand save karein</Button>
            {feedback && <p role="status" className="text-sm text-teal">{feedback}</p>}
          </section>
        </form>

        <div className="space-y-7">
          <section className="space-y-4 rounded-lg border border-border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-peach/60 text-foreground"><UserRound className="size-5" aria-hidden="true" /></span>
              <div><h2 className="text-xl font-semibold">Mera bharosemand vyakti</h2><p className="text-sm leading-relaxed text-muted-foreground">Aap chahein to kisi apne ka naam aur phone save karein.</p></div>
            </div>
            {trustedContact ? (
              <div className="space-y-4 rounded-md bg-muted/50 p-4">
                <div><p className="font-semibold">{trustedContact.name}</p><p className="text-sm text-muted-foreground">{trustedContact.phone}</p></div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" className="min-h-11" onClick={() => setContactAction("call")}>Call karne ke liye poochhein</Button>
                  <Button type="button" variant="outline" className="min-h-11" onClick={() => setContactAction("message")}>Message bhejne ke liye poochhein</Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSave} className="space-y-3">
                <div className="space-y-2"><label htmlFor="contact-name" className="font-medium">Unka naam</label><Input id="contact-name" value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder="Naam" required maxLength={80} /></div>
                <div className="space-y-2"><label htmlFor="contact-phone" className="font-medium">Phone number</label><Input id="contact-phone" type="tel" value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} placeholder="Phone number" required maxLength={30} /></div>
                <Button type="submit" variant="outline" className="min-h-11">Meri marzi se save karein</Button>
              </form>
            )}
            <p className="text-sm leading-relaxed text-muted-foreground">Call ya message sirf aapki alag se pushti ke baad khulega. Koi contact apne-aap nahi kiya jayega.</p>
          </section>

          <section className="space-y-4 rounded-lg border border-border bg-muted/45 p-5 sm:p-6">
            <div className="flex items-start gap-3"><ShieldCheck className="mt-1 size-5 shrink-0 text-teal" aria-hidden="true" /><div><h2 className="text-lg font-semibold">Aapki jaankari</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Baatcheet aur yaad-dihani is browser ke local storage mein rehti hain. Is device ko share karte hain to browser data saaf karna na bhoolein. Samvaad kisi live AI ya sarkari seva se juda nahi hai.</p></div></div>
            <Button type="button" variant="destructive" className="min-h-11" onClick={() => setClearOpen(true)}><Trash2 aria-hidden="true" /> Meri pasand aur contact saaf karein</Button>
          </section>
          <p className="text-sm text-muted-foreground">{feedback}</p>
        </div>
      </div>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Personal jaankari saaf karein?</DialogTitle><DialogDescription>Aapki bhasha, naam, pasandida topics aur trusted contact delete honge. Baatcheet aur reminders alag rahenge.</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setClearOpen(false)}>Radd karein</Button>
            <Button type="button" variant="destructive" onClick={confirmClear}>Haan, saaf karein</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={contactAction !== null} onOpenChange={(open) => { if (!open) setContactAction(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{contactAction === "call" ? "Call karne ki pushti" : "Message bhejne ki pushti"}</DialogTitle>
            <DialogDescription>{trustedContact ? `${trustedContact.name} ko ${contactAction === "call" ? "call" : "message"} karne se pehle aapki pushti chahiye.` : "Trusted contact nahi mila."}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setContactAction(null)}>Nahi, radd karein</Button>
            {trustedContact && contactAction && (
              <Button asChild>
                <a href={`${contactAction === "call" ? "tel" : "sms"}:${encodeURIComponent(trustedContact.phone)}`} onClick={() => setContactAction(null)}>
                  Haan, {contactAction === "call" ? "call kholein" : "message kholein"}
                </a>
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
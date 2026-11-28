import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlarmClock, Bell, Check, CircleCheck, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSamvaad } from "@/context/SamvaadContext";
import { localDateString, parseReminderText, type Reminder } from "@/lib/samvaad";

export const Route = createFileRoute("/reminders")({
  head: () => ({
    meta: [
      { title: "Yaad-dihani — Samvaad" },
      { name: "description", content: "Create, check, and complete personal reminders with Samvaad." },
      { property: "og:title", content: "Yaad-dihani — Samvaad" },
      { property: "og:description", content: "Keep everyday reminders close with Samvaad." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

function RemindersPage() {
  const { reminders, addReminder, updateReminder, deleteReminder, pendingReminderDraft, setPendingReminderDraft } = useSamvaad();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(() => localDateString(new Date()));
  const [time, setTime] = useState("09:00");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notificationState, setNotificationState] = useState("checking");

  useEffect(() => {
    if (!pendingReminderDraft) return;
    setTitle(pendingReminderDraft.title);
    setDate(pendingReminderDraft.date);
    setTime(pendingReminderDraft.time);
    setPendingReminderDraft(null);
  }, [pendingReminderDraft, setPendingReminderDraft]);

  useEffect(() => {
    if (!("Notification" in window)) {
      setNotificationState("unsupported");
      return;
    }
    setNotificationState(window.Notification.permission);
  }, []);

  useEffect(() => {
    if (notificationState !== "granted") return;
    const checkDue = () => {
      const now = new Date();
      const today = localDateString(now);
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      reminders.forEach((reminder) => {
        if (reminder.completed || reminder.notifiedAt || reminder.date > today || (reminder.date === today && reminder.time > currentTime)) return;
        new window.Notification(`Samvaad yaad dilata hai: ${reminder.title}`, { body: "Aapka reminder abhi hai." });
        updateReminder({ ...reminder, notifiedAt: now.toISOString() });
      });
    };
    checkDue();
    const timer = window.setInterval(checkDue, 30_000);
    return () => window.clearInterval(timer);
  }, [notificationState, reminders, updateReminder]);

  const sortedReminders = useMemo(() => [...reminders].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [reminders]);
  const activeReminders = sortedReminders.filter((reminder) => !reminder.completed);
  const completedReminders = sortedReminders.filter((reminder) => reminder.completed);
  const selectedForDelete = reminders.find((reminder) => reminder.id === deleteId);

  const resetForm = () => {
    setTitle("");
    setDate(localDateString(new Date()));
    setTime("09:00");
    setEditingId(null);
  };

  const handleParse = () => {
    if (!title.trim()) return;
    const parsed = parseReminderText(title);
    setTitle(parsed.title);
    setDate(parsed.date);
    setTime(parsed.time);
  };

  const requestConfirmation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !date || !time) return;
    setConfirmOpen(true);
  };

  const commitReminder = () => {
    if (!title.trim() || !date || !time) return;
    if (editingId) {
      const existing = reminders.find((reminder) => reminder.id === editingId);
      if (existing) updateReminder({ ...existing, title: title.trim(), date, time, notifiedAt: null });
    } else {
      addReminder({ title: title.trim(), date, time });
    }
    setConfirmOpen(false);
    resetForm();
  };

  const editReminder = (reminder: Reminder) => {
    setTitle(reminder.title);
    setDate(reminder.date);
    setTime(reminder.time);
    setEditingId(reminder.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const askNotificationPermission = async () => {
    if (!("Notification" in window)) {
      setNotificationState("unsupported");
      return;
    }
    const permission = await window.Notification.requestPermission();
    setNotificationState(permission);
  };

  const formatDate = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long" });

  return (
    <main className="space-y-8">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase text-teal"><AlarmClock className="size-4" aria-hidden="true" /> Aapka apna waqt</p>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Yaad-dihani</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">Chhoti-badi baatein yahan likh dein, taaki yaad rakhna aasan ho.</p>
      </header>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <form onSubmit={requestConfirmation} className="h-fit space-y-5 rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">{editingId ? "Yaad-dihani badlein" : "Nayi yaad-dihani"}</h2>
            <p className="text-sm text-muted-foreground">Aap Hindi ya English mein bolkar bhi samay bhar sakte hain.</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="reminder-title" className="font-medium">Kya yaad rakhna hai?</label>
            <Input id="reminder-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Jaise: dawa lena" maxLength={100} required />
            <Button type="button" variant="outline" size="sm" onClick={handleParse} disabled={!title.trim()}>Baat se samay bharne ki koshish karein</Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="reminder-date" className="font-medium">Din</label>
              <Input id="reminder-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <label htmlFor="reminder-time" className="font-medium">Samay</label>
              <Input id="reminder-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" className="min-h-11"><Plus aria-hidden="true" /> {editingId ? "Badlav janchein" : "Yaad-dihani janchein"}</Button>
            {editingId && <Button type="button" variant="outline" className="min-h-11" onClick={resetForm}>Radd karein</Button>}
          </div>
        </form>

        <div className="space-y-6">
          <section aria-labelledby="upcoming-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="upcoming-heading" className="text-xl font-semibold">Aane wali yaad-dihani ({activeReminders.length})</h2>
              {notificationState === "default" && (
                <Button type="button" variant="outline" size="sm" onClick={askNotificationPermission}><Bell aria-hidden="true" /> Notification chalu karein</Button>
              )}
              {notificationState === "granted" && <span className="inline-flex items-center gap-1 text-sm text-teal"><CircleCheck className="size-4" aria-hidden="true" /> Notification chalu</span>}
            </div>
            {activeReminders.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/40 p-6 text-center">
                <p className="font-medium">Abhi koi yaad-dihani nahi hai.</p>
                <p className="mt-1 text-sm text-muted-foreground">Jab zaroorat ho, ek chhoti si baat yahan likh dein.</p>
              </div>
            ) : activeReminders.map((reminder) => (
              <article key={reminder.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-card p-4">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{reminder.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{formatDate(reminder.date)} · {reminder.time}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Mark ${reminder.title} complete`} onClick={() => updateReminder({ ...reminder, completed: true })}><Check className="size-5" /></Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${reminder.title}`} onClick={() => editReminder(reminder)}><Pencil className="size-5" /></Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${reminder.title}`} onClick={() => setDeleteId(reminder.id)}><Trash2 className="size-5" /></Button>
                </div>
              </article>
            ))}
          </section>

          {completedReminders.length > 0 && (
            <section aria-labelledby="completed-heading" className="space-y-3">
              <h2 id="completed-heading" className="text-lg font-semibold">Poora hua ({completedReminders.length})</h2>
              {completedReminders.map((reminder) => (
                <article key={reminder.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border/70 bg-muted/30 p-4">
                  <div className="min-w-0"><h3 className="truncate text-muted-foreground line-through">{reminder.title}</h3><p className="text-sm text-muted-foreground">{formatDate(reminder.date)} · {reminder.time}</p></div>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Delete completed reminder ${reminder.title}`} onClick={() => setDeleteId(reminder.id)}><Trash2 className="size-5" /></Button>
                </article>
              ))}
            </section>
          )}
        </div>
      </section>

      <aside className="flex items-start gap-3 rounded-lg bg-peach/35 p-4 text-sm leading-relaxed text-foreground">
        <Bell className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
        <p>Browser notification tab khula hone par hi aa sakti hai. App band hone par reminder chalne ki guarantee nahi hai. Notification sirf aapki permission ke baad chalu hoti hai.</p>
      </aside>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Is yaad-dihani ko save karein?</DialogTitle>
            <DialogDescription>Save karne se pehle baat aur samay dekh lijiye.</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg bg-sage/30 p-4"><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-muted-foreground">{date ? formatDate(date) : "Din chunein"} · {time || "Samay chunein"}</p></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>Badlein</Button>
            <Button type="button" onClick={commitReminder}>Haan, save karein</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteId)} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yaad-dihani mita dein?</DialogTitle>
            <DialogDescription>{selectedForDelete?.title ? `“${selectedForDelete.title}” ko is device se delete kar diya jayega.` : "Yeh yaad-dihani is device se delete kar di jayegi."}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>Radd karein</Button>
            <Button type="button" variant="destructive" onClick={() => { if (deleteId) deleteReminder(deleteId); setDeleteId(null); }}>Mita dein</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
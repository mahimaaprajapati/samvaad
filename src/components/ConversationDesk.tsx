import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUp, BookOpenText, FileText, Mic, Pause, ShieldCheck, Trash2 } from "lucide-react";

import { Companion, type CompanionMood } from "@/components/Companion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DocumentReader } from "@/components/DocumentReader";
import { useSamvaad } from "@/context/SamvaadContext";
import { useSpeech } from "@/hooks/useSpeech";
import { getAssistantReply, parseReminderText } from "@/lib/samvaad";

const starters = [
  "Mujhse thodi baat karo.",
  "Kal subah 8 baje dawa yaad dilana.",
  "Is document mein kya likha hai?",
  "Meri pension ka form kaise bharein?",
  "Mujhe ek bhajan sunao.",
];

const stateText: Record<string, string> = {
  idle: "Tap karke baat shuru karein",
  greeting: "Namaste, aapko dekhkar khushi hui",
  listening: "Main sun raha hoon…",
  thinking: "Ek pal, main samajh raha hoon…",
  speaking: "Main aapko jawab de raha hoon…",
  error: "Koi baat nahi. Aap type karke bata sakte hain.",
};

const guidePrompts = [
  "Yeh sirf namuna hai. Aapka udaharan naam kya rakhein?",
  "Namuna kis shehar ya zिले ke liye hai?",
  "Aapko agla kaam yaad rakhne ke liye kya likhna hai?",
];

export function ConversationDesk({ compact = false }: { compact?: boolean }) {
  const { messages, addMessage, clearMessages, preferences, setPendingReminderDraft } = useSamvaad();
  const { voiceSupported, startListening, stopListening, speak, stopSpeaking } = useSpeech();
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<CompanionMood>(compact ? "greeting" : "idle");
  const [notice, setNotice] = useState("");
  const [clearOpen, setClearOpen] = useState(false);
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideStep, setGuideStep] = useState(0);
  const [guideAnswers, setGuideAnswers] = useState(["", "", ""]);
  const visibleMessages = compact ? messages.slice(-3) : messages;

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;
    setNotice("");
    addMessage("user", text);
    setInput("");
    setPhase("thinking");
    window.setTimeout(() => {
      const reply = getAssistantReply(text, preferences.language);
      if (reply.action === "reminders") setPendingReminderDraft(parseReminderText(text));
      addMessage("assistant", reply.text, reply.action);
      const isSpeaking = speak(reply.text, preferences.language, () => setPhase("idle"));
      setPhase(isSpeaking ? "speaking" : "idle");
    }, 350);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleListen = () => {
    setNotice("");
    setPhase("listening");
    const started = startListening(
      preferences.language,
      (transcript) => sendMessage(transcript),
      (message) => {
        setNotice(message);
        setPhase("error");
      },
    );
    if (!started) setPhase("error");
  };

  const handleMascot = () => {
    if (phase === "listening") {
      stopListening();
      setPhase("idle");
      return;
    }
    if (phase === "speaking") {
      stopSpeaking();
      setPhase("idle");
      return;
    }
    handleListen();
  };

  const startGuide = () => {
    setGuideAnswers(["", "", ""]);
    setGuideStep(0);
    setGuideOpen(true);
    const started = speak(guidePrompts[0] ?? "Sample form", preferences.language);
    if (!started) setNotice("Voice playback is not available in this browser.");
  };

  const nextGuideStep = () => {
    if (guideStep < guidePrompts.length - 1) {
      const next = guideStep + 1;
      setGuideStep(next);
      speak(guidePrompts[next] ?? "Aap aage badhein.", preferences.language);
      return;
    }
    const [name, place, note] = guideAnswers;
    const summary = `Yeh namuna poora hua. ${name || "Meera"}, ${place || "aapke shehar"} ke liye: ${note || "agla kaam yaad rakhein"}. Yeh jaankari save nahi hui hai.`;
    addMessage("assistant", summary);
    setGuideOpen(false);
  };

  return (
    <section className="space-y-7" aria-label="Samvaad conversation">
      <div className={`grid items-center gap-6 ${compact ? "md:grid-cols-[minmax(0,1fr)_minmax(17rem,0.8fr)]" : "md:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]"}`}>
        {compact ? (
          <div className="order-2 space-y-4 md:order-1">
            <p className="inline-flex items-center gap-2 rounded-full bg-sage/45 px-3 py-1 text-sm font-medium text-foreground">
              <span className="size-2 rounded-full bg-teal" aria-hidden="true" />
              Aapke saath, har roz
            </p>
            <h1 className="max-w-xl font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Namaste{preferences.preferredName ? `, ${preferences.preferredName}` : ""}! Main SAMVAAD hoon.
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
              Aaj aapka din kaisa raha? Bataiye, main aapki kya madad kar sakta hoon?
            </p>
            <p className="text-sm font-medium text-teal">Just speak. We’ll understand!</p>
          </div>
        ) : (
          <div className="order-2 space-y-3 md:order-1">
            <p className="text-sm font-semibold uppercase text-teal">Aapki baatcheet</p>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">Aaram se baat karein</h1>
            <p className="max-w-lg text-muted-foreground">Main yahin hoon. Aap apni baat Hindi, Hinglish ya English mein keh sakte hain.</p>
          </div>
        )}

        <div className={`flex flex-col items-center ${compact ? "order-1 md:order-2" : "order-1 md:order-2"}`}>
          <div className="relative grid place-items-center">
            <Companion mood={phase} onClick={handleMascot} />
            {voiceSupported && (
              <span className="absolute bottom-[10%] right-[4%] grid size-11 place-items-center rounded-full border border-border bg-card text-teal shadow-sm" aria-hidden="true">
                <Mic className="size-5" />
              </span>
            )}
          </div>
          <p aria-live="polite" className={`min-h-7 text-center text-base font-semibold ${phase === "error" ? "text-destructive" : "text-teal"}`}>
            {stateText[phase]}
          </p>
          {notice && <p role="status" className="max-w-sm text-center text-sm text-muted-foreground">{notice}</p>}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <Button type="button" variant={phase === "listening" ? "secondary" : "outline"} className="min-h-11" onClick={() => {
            if (phase === "listening") {
              stopListening();
              setPhase("idle");
            } else {
              handleListen();
            }
          }}>
              <Mic aria-hidden="true" /> {phase === "listening" ? "Sun raha hoon" : "Boliye"}
            </Button>
            {phase === "speaking" && (
              <Button type="button" variant="ghost" className="min-h-11" onClick={() => { stopSpeaking(); setPhase("idle"); }}>
                <Pause aria-hidden="true" /> Rokiye
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Aap bol sakte hain ya neeche type kar sakte hain.</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setDocumentsOpen(true)}>
              <FileText aria-hidden="true" /> Kaghaz padhein
            </Button>
            {messages.length > 0 && (
              <Button type="button" variant="ghost" size="sm" aria-label="Clear conversation" onClick={() => setClearOpen(true)}>
                <Trash2 aria-hidden="true" /> Baat saaf karein
              </Button>
            )}
          </div>
        </div>

        {visibleMessages.length > 0 ? (
          <div className={`space-y-3 ${compact ? "max-h-72 overflow-y-auto" : "max-h-[34rem] overflow-y-auto"}`} aria-live="polite" aria-label="Conversation messages">
            {visibleMessages.map((message) => (
              <article key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[92%] space-y-2 rounded-lg px-4 py-3 sm:max-w-[80%] ${message.role === "user" ? "bg-secondary text-secondary-foreground" : "border border-border bg-card text-card-foreground"}`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs opacity-75">
                    <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</time>
                    {message.role === "assistant" && <span className="inline-flex items-center gap-1"><BookOpenText className="size-3" aria-hidden="true" /> Aapke device par jawab</span>}
                  </div>
                  {message.action === "reminders" && (
                    <Button asChild size="sm" variant="outline"><Link to="/reminders">Yaad-dihani banayein</Link></Button>
                  )}
                  {message.action === "documents" && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setDocumentsOpen(true)}>Tasveer chunein</Button>
                  )}
                  {message.action === "sample-form" && (
                    <Button type="button" size="sm" variant="outline" onClick={startGuide}>Namuna form dekhein</Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-3 rounded-lg border border-border bg-card/70 p-4 sm:p-5">
            <p className="font-medium text-foreground">Yahan se shuru karein</p>
            <div className="flex flex-wrap gap-2">
              {starters.map((starter, index) => (
                <Button key={starter} type="button" variant={index % 2 === 0 ? "secondary" : "outline"} size="sm" className="h-auto min-h-10 whitespace-normal text-left" onClick={() => sendMessage(starter)}>
                  {starter}
                </Button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-sm">
          <label htmlFor="samvaad-message" className="sr-only">Aap kya kehna chahte hain?</label>
          <Input
            id="samvaad-message"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Yahan apni baat likhein…"
            className="min-h-12 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
            autoComplete="off"
          />
          <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" aria-label="Use microphone" onClick={handleListen}>
            <Mic className="size-5" />
          </Button>
          <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" aria-label="Send message" disabled={!input.trim()}>
            <ArrowUp className="size-5" />
          </Button>
        </form>

        {compact && <Link to="/conversations" className="inline-flex min-h-10 items-center text-sm font-semibold text-teal underline-offset-4 hover:underline">Saari baatcheet dekhein <span aria-hidden="true">→</span></Link>}

        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
          Yeh local demo hai; AI service se connect nahi hai. Aapki baat isi device par save hoti hai.
        </p>
      </div>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Saari baatcheet saaf karein?</DialogTitle>
            <DialogDescription>Yeh device par save hui conversation delete ho jayegi. Isse wapas nahi la sakte.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setClearOpen(false)}>Radd karein</Button>
            <Button type="button" variant="destructive" onClick={() => { clearMessages(); setClearOpen(false); }}>Saaf karein</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DocumentReader open={documentsOpen} onOpenChange={setDocumentsOpen} />

      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Namuna seva-form</DialogTitle>
            <DialogDescription>Yeh sirf dekhne ke liye hai. Asli bank ya sarkari jaankari yahan na likhein. Jawab save nahi honge.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm font-medium text-teal">Sawaal {guideStep + 1} / {guidePrompts.length}</p>
            <label htmlFor="guide-answer" className="block leading-relaxed">{guidePrompts[guideStep]}</label>
            <Input
              id="guide-answer"
              value={guideAnswers[guideStep] ?? ""}
              onChange={(event) => setGuideAnswers((current) => current.map((answer, index) => index === guideStep ? event.target.value : answer))}
              placeholder="Sirf kalpanik jaankari"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setGuideOpen(false)}>Band karein</Button>
            <Button type="button" onClick={nextGuideStep}>{guideStep === guidePrompts.length - 1 ? "Namuna poora karein" : "Agla sawaal"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
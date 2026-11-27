import { useEffect, useState } from "react";
import { FileImage, LoaderCircle, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSamvaad } from "@/context/SamvaadContext";
import { useSpeech } from "@/hooks/useSpeech";

export function DocumentReader({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { preferences } = useSamvaad();
  const { speak } = useSpeech();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const runOcr = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setExtractedText("");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(preferences.language === "en" ? "eng" : "eng+hin");
      const result = await worker.recognize(file);
      setExtractedText(result.data.text.trim());
      await worker.terminate();
    } catch {
      setError("Text padhne ke liye abhi internet se free language files nahi mil paayin. Tasveer aapke device se kahin bheji nahi gayi.");
    } finally {
      setBusy(false);
    }
  };

  const plainRead = extractedText
    .split(/[.!?\n]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(". ");

  return (
    <Dialog open={open} onOpenChange={(next) => {
      onOpenChange(next);
      if (!next) {
        setFile(null);
        setExtractedText("");
        setError("");
      }
    }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Kagaz ko saath mein padhein</DialogTitle>
          <DialogDescription>Saaf photo chunein ya camera kholein. Text padhne ka kaam aapke browser mein hota hai.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <label htmlFor="document-image" className="flex min-h-14 cursor-pointer items-center justify-center gap-3 rounded-lg border border-dashed border-teal/60 bg-sage/20 px-4 py-3 text-center font-medium text-foreground hover:bg-sage/35">
            <FileImage className="size-5 text-teal" aria-hidden="true" />
            {file ? "Doosri tasveer chunein" : "Photo chunein ya camera se lein"}
          </label>
          <input id="document-image" type="file" accept="image/*" capture="environment" className="sr-only" onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            setFile(selected);
            setExtractedText("");
            setError("");
          }} />
          {previewUrl && file && (
            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3">
              <img src={previewUrl} alt={`Selected document: ${file.name}`} className="mx-auto max-h-64 max-w-full rounded-md object-contain" />
              <p className="truncate text-center text-sm text-muted-foreground">{file.name}</p>
            </div>
          )}
          {file && (
            <Button type="button" className="min-h-11 w-full" onClick={runOcr} disabled={busy}>
              {busy ? <><LoaderCircle className="animate-spin" aria-hidden="true" /> Main padh raha hoon…</> : "Isme likha hua padhein"}
            </Button>
          )}
          {error && <p role="alert" className="rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">{error}</p>}
          {extractedText && (
            <div className="space-y-3 rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">Maine yeh padha</h3>
                <Button type="button" size="sm" variant="outline" onClick={() => speak(extractedText, preferences.language)}>
                  <Volume2 aria-hidden="true" /> Sunkar padhein
                </Button>
              </div>
              <p className="max-h-48 overflow-auto whitespace-pre-wrap text-sm leading-relaxed">{extractedText}</p>
              <div className="rounded-md bg-secondary/60 p-3">
                <p className="mb-1 text-sm font-semibold">Aasaan mein</p>
                <p className="text-sm leading-relaxed">Is tasveer se saaf dikhne wali baat: {plainRead || "kuchh shabd saaf nahi padhe gaye."}</p>
              </div>
            </div>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">Haath se likha ya dhundhla Hindi text galat padh sakta hai. Zaroori baat ko original kagaz se milayein; koi text yahan se bahar nahi bheja jata.</p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Band karein</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
import { z } from "zod";

export const LanguageSchema = z.enum(["hi", "hinglish", "en"]);
export type Language = z.infer<typeof LanguageSchema>;

export const PreferenceSchema = z.object({
  language: LanguageSchema,
  preferredName: z.string().max(48),
  favoriteTopics: z.array(z.string()),
  responseStyle: z.enum(["gentle", "brief", "detailed"]),
  reminderPreference: z.enum(["all", "medicine", "important"]),
  consent: z.boolean(),
  highContrast: z.boolean(),
  largeText: z.boolean(),
});
export type Preferences = z.infer<typeof PreferenceSchema>;

export const ReminderSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(100),
  date: z.string(),
  time: z.string(),
  completed: z.boolean(),
  notifiedAt: z.string().nullable(),
});
export type Reminder = z.infer<typeof ReminderSchema>;

export const ContactSchema = z.object({
  name: z.string().min(1).max(80),
  phone: z.string().min(5).max(30),
});
export type TrustedContact = z.infer<typeof ContactSchema>;

export const MessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  text: z.string(),
  createdAt: z.string(),
  action: z.enum(["reminders", "documents", "sample-form"]).nullable().optional(),
});
export type ConversationMessage = z.infer<typeof MessageSchema>;

export const StorageSchema = z.object({
  messages: z.array(MessageSchema).default([]),
  reminders: z.array(ReminderSchema).default([]),
  preferences: PreferenceSchema.nullable().default(null),
  trustedContact: ContactSchema.nullable().default(null),
});

export const defaultPreferences: Preferences = {
  language: "hinglish",
  preferredName: "",
  favoriteTopics: [],
  responseStyle: "gentle",
  reminderPreference: "all",
  consent: false,
  highContrast: false,
  largeText: false,
};

export function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type ReminderDraft = Pick<Reminder, "title" | "date" | "time">;

export function parseReminderText(text: string, now = new Date()): ReminderDraft {
  const timeMatch = text.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i);
  const hour = timeMatch ? Number(timeMatch[1]) : 9;
  const minute = timeMatch?.[2] ? Number(timeMatch[2]) : 0;
  const suffix = timeMatch?.[3]?.toLowerCase();
  const isEvening = /shaam|raat|evening|night|शाम|रात/i.test(text);
  const isMorning = /subah|morning|सुबह/i.test(text);
  const adjustedHour = suffix === "pm" || (isEvening && hour < 12)
    ? hour % 12 + 12
    : suffix === "am" || isMorning
      ? hour % 12
      : hour;

  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  if (/\bkal\b|कल|tomorrow/i.test(text)) {
    date.setDate(date.getDate() + 1);
  } else if (!/\baaj\b|आज|today/i.test(text) && timeMatch) {
    const proposed = new Date(now);
    proposed.setHours(adjustedHour, minute, 0, 0);
    if (proposed.getTime() <= now.getTime()) date.setDate(date.getDate() + 1);
  }

  const title = text
    .replace(timeMatch?.[0] ?? "", " ")
    .replace(/kal|कल|tomorrow|aaj|आज|today|subah|सुबह|shaam|शाम|raat|रात|morning|evening|night/gi, " ")
    .replace(/mujhe|please|yaad|dilana|remind|me|remember|karna|baje|at|set|alarm|for|to|on|my/gi, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    title: title || (/dawa|medicine|दवा/i.test(text) ? "Dawa" : "Reminder"),
    date: localDateString(date),
    time: `${String(Math.min(Math.max(adjustedHour, 0), 23)).padStart(2, "0")}:${String(Math.min(Math.max(minute, 0), 59)).padStart(2, "0")}`,
  };
}

export type AssistantReply = {
  text: string;
  action: ConversationMessage["action"];
};

export function getAssistantReply(text: string, language: Language): AssistantReply {
  const normalized = text.toLocaleLowerCase();
  const intent = /pension|पेंशन/i.test(normalized)
    ? "pension"
    : /bank|बैंक|account|खाता/i.test(normalized)
      ? "bank"
      : /doctor|hospital|health|medicine|दवा|डॉक्टर|अस्पताल|सेहत/i.test(normalized)
        ? "health"
        : /document|paper|kagaz|कागज़|दस्तावेज़|फोटो|photo/i.test(normalized)
          ? "document"
          : /remind|reminder|yaad|याद|दवा/i.test(normalized)
            ? "reminder"
            : /bhajan|भजन|prayer|प्रार्थना/i.test(normalized)
              ? "devotional"
              : /joke|चुटकुला|mazak|मज़ाक/i.test(normalized)
                ? "joke"
                : /story|kahani|कहानी/i.test(normalized)
                  ? "story"
                  : /hello|namaste|नमस्ते|hi there|kaise ho|कैसे हो/i.test(normalized)
                    ? "greeting"
                    : "chat";

  const replies: Record<Language, Record<string, string>> = {
    hi: {
      pension: "मैं आपको पेंशन की जानकारी धीरे-धीरे समझा सकता हूँ। यह एक नमूना मार्गदर्शन है; असली आवेदन के लिए अपने सरकारी सेवा केंद्र से पुष्टि करें।",
      bank: "मैं बैंक की सामान्य प्रक्रिया समझा सकता हूँ। यह नमूना जानकारी है—कृपया PIN, OTP या पासवर्ड किसी के साथ साझा न करें।",
      health: "मैं सामान्य जानकारी दे सकता हूँ, लेकिन डॉक्टर की सलाह की जगह नहीं ले सकता। परेशानी हो तो अपने डॉक्टर या स्वास्थ्य केंद्र से बात करें।",
      document: "आप कागज़ की साफ़ तस्वीर भेजें। मैं उसमें पढ़े गए शब्द दिखाऊँगा; लिखावट या धुंधला हिंदी पाठ गलत पढ़ा जा सकता है।",
      reminder: "ज़रूर। मैं याद दिलाने का समय और बात आपसे पक्का करूँगा। अगली स्क्रीन पर विवरण जाँच लें।",
      devotional: "ज़रूर, मैं आपके साथ एक शांत प्रार्थना का समय बिताऊँगा। आप चाहें तो अपना पसंदीदा भजन बताइए।",
      joke: "एक हल्का-फुल्का मज़ाक: घड़ी ने चाय क्यों नहीं पी? क्योंकि उसके पास पहले से ही सेकंड थे!",
      story: "एक छोटी कहानी सुनाऊँ? एक नन्ही चिड़िया रोज़ अपने पेड़ पर लौटती थी—उसे पता था, घर वही है जहाँ अपनापन मिले।",
      greeting: "नमस्ते! आपसे बात करके अच्छा लगा। आज मैं आपकी किस तरह मदद करूँ?",
      chat: "मैं यहीं हूँ। आप आराम से बताइए—आज आपके मन में क्या चल रहा है?",
    },
    hinglish: {
      pension: "Main pension ki basic process aaram se samjha sakta hoon. Yeh sirf sample guidance hai; asli form ke liye apne sarkari seva kendra se confirm karein.",
      bank: "Main bank ki aam process samjhaunga. Yeh sample jaankari hai—apna PIN, OTP ya password kabhi share na karein.",
      health: "Main general jaankari de sakta hoon, doctor ki salah ki jagah nahi. Takleef ho to apne doctor ya health centre se baat karein.",
      document: "Aap kagaz ki saaf photo bhejiye. Main jo shabd padh paunga woh dikhaunga; dhundhla ya handwritten Hindi text galat ho sakta hai.",
      reminder: "Bilkul. Main yaad dilane ka samay aur baat aapse pakka karunga. Agli screen par details dekh lijiye.",
      devotional: "Zaroor, main aapke saath ek shaant prarthana ka waqt bitaunga. Aap apna pasandida bhajan bata sakte hain.",
      joke: "Ek halka sa mazaak: ghadi ne chai kyun nahi pi? Kyunki uske paas pehle se hi seconds the!",
      story: "Ek chhoti kahani: ek chidiya roz apne ped par lautti thi, kyunki use pata tha ki ghar wahi hai jahan apnapan mile.",
      greeting: "Namaste! Aapse baat karke achha laga. Aaj main aapki kis tarah madad karun?",
      chat: "Main yahin hoon. Aap aaram se bataiye— aaj aapke mann mein kya chal raha hai?",
    },
    en: {
      pension: "I can walk you through general pension steps. This is sample guidance; please confirm real applications with an official service centre.",
      bank: "I can explain common banking steps. This is sample information—never share your PIN, one-time code, or password.",
      health: "I can share general information, but I cannot replace a clinician. Please contact your doctor or local health centre for care.",
      document: "Upload a clear photo of the page. I can show text I read; handwriting and blurry Hindi may be inaccurate.",
      reminder: "Of course. I’ll help you confirm what to remember and when. Please review the details on the next screen.",
      devotional: "Of course. We can take a quiet moment together. Tell me a prayer or devotional song you enjoy.",
      joke: "A gentle joke: Why did the clock skip its tea? It already had seconds!",
      story: "A little story: a small bird returned to its tree each day, because home was where it felt welcome.",
      greeting: "Hello! It’s lovely to talk with you. What can I help you with today?",
      chat: "I’m right here. Take your time—what’s on your mind today?",
    },
  };

  const action: AssistantReply["action"] =
    intent === "reminder" ? "reminders" : intent === "document" ? "documents" :
      intent === "pension" || intent === "bank" || intent === "health" ? "sample-form" : null;

  return { text: replies[language][intent] ?? replies[language]["chat"] ?? "I’m here with you. Tell me what you need.", action };
}
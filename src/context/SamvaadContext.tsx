import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  ContactSchema,
  defaultPreferences,
  PreferenceSchema,
  ReminderSchema,
  StorageSchema,
  type ConversationMessage,
  type Preferences,
  type ReminderDraft,
  type Reminder,
  type TrustedContact,
} from "@/lib/samvaad";

type SamvaadContextValue = {
  messages: ConversationMessage[];
  reminders: Reminder[];
  preferences: Preferences;
  trustedContact: TrustedContact | null;
  pendingReminderDraft: ReminderDraft | null;
  hydrated: boolean;
  addMessage: (role: ConversationMessage["role"], text: string, action?: ConversationMessage["action"]) => void;
  clearMessages: () => void;
  setPendingReminderDraft: (draft: ReminderDraft | null) => void;
  addReminder: (reminder: Omit<Reminder, "id" | "completed" | "notifiedAt">) => void;
  updateReminder: (reminder: Reminder) => void;
  deleteReminder: (id: string) => void;
  updatePreferences: (next: Preferences) => void;
  saveTrustedContact: (contact: TrustedContact) => void;
  clearPersonalMemory: () => void;
};

const SamvaadContext = createContext<SamvaadContextValue | null>(null);
const STORAGE_KEY = "samvaad-companion-v1";

export function SamvaadProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [trustedContact, setTrustedContact] = useState<TrustedContact | null>(null);
  const [pendingReminderDraft, setPendingReminderDraft] = useState<ReminderDraft | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = StorageSchema.safeParse(JSON.parse(saved));
        if (parsed.success) {
          setMessages(parsed.data.messages);
          setReminders(parsed.data.reminders);
          setPreferences(parsed.data.preferences ?? defaultPreferences);
          setTrustedContact(parsed.data.trustedContact);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        messages,
        reminders,
        preferences: preferences.consent ? PreferenceSchema.parse(preferences) : null,
        trustedContact: trustedContact ? ContactSchema.parse(trustedContact) : null,
      }));
    } catch {
      // Private browsing or a full storage quota should not interrupt the conversation.
    }
  }, [hydrated, messages, reminders, preferences, trustedContact]);

  useEffect(() => {
    if (!hydrated) return;
    const root = window.document.documentElement;
    root.classList.toggle("high-contrast", preferences.highContrast);
    root.classList.toggle("large-text", preferences.largeText);
  }, [hydrated, preferences.highContrast, preferences.largeText]);

  const addMessage = useCallback((role: ConversationMessage["role"], text: string, action: ConversationMessage["action"] = null) => {
    const message = { id: crypto.randomUUID(), role, text, createdAt: new Date().toISOString(), action };
    setMessages((current) => [...current, message]);
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  const addReminder = useCallback((reminder: Omit<Reminder, "id" | "completed" | "notifiedAt">) => {
    setReminders((current) => [...current, ReminderSchema.parse({
      ...reminder,
      id: crypto.randomUUID(),
      completed: false,
      notifiedAt: null,
    })]);
  }, []);

  const updateReminder = useCallback((reminder: Reminder) => {
    setReminders((current) => current.map((item) => item.id === reminder.id ? ReminderSchema.parse(reminder) : item));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setReminders((current) => current.filter((item) => item.id !== id));
  }, []);

  const updatePreferences = useCallback((next: Preferences) => {
    setPreferences(PreferenceSchema.parse(next));
  }, []);

  const saveTrustedContact = useCallback((contact: TrustedContact) => {
    setTrustedContact(ContactSchema.parse(contact));
  }, []);

  const clearPersonalMemory = useCallback(() => {
    setPreferences(defaultPreferences);
    setTrustedContact(null);
  }, []);

  const value = useMemo(() => ({
    messages,
    reminders,
    preferences,
    trustedContact,
    pendingReminderDraft,
    hydrated,
    addMessage,
    clearMessages,
    setPendingReminderDraft,
    addReminder,
    updateReminder,
    deleteReminder,
    updatePreferences,
    saveTrustedContact,
    clearPersonalMemory,
  }), [
    messages, reminders, preferences, trustedContact, pendingReminderDraft, hydrated, addMessage, clearMessages,
    setPendingReminderDraft,
    addReminder, updateReminder, deleteReminder, updatePreferences, saveTrustedContact, clearPersonalMemory,
  ]);

  return <SamvaadContext.Provider value={value}>{children}</SamvaadContext.Provider>;
}

export function useSamvaad() {
  const context = useContext(SamvaadContext);
  if (!context) throw new Error("useSamvaad must be used inside SamvaadProvider");
  return context;
}
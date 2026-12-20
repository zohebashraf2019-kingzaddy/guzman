"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { CartLine } from "./pricing";

export type EventInfo = {
  eventType?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  multiDay?: boolean;
  endDate?: string;
  city?: string;
  zip?: string;
  guests?: number;
  setting?: "indoor" | "outdoor" | "both";
  surface?: string;
};

type CartState = {
  event: EventInfo;
  lines: CartLine[];
  lastRemoved?: { line: CartLine; index: number };
  /** Drives the "added" confirmation. Not persisted. */
  lastAdded?: { slug: string; qty: number; at: number };
  dismissAdded: () => void;
  planStep: number;
  setEvent: (p: Partial<EventInfo>) => void;
  addLine: (slug: string, qty?: number, options?: Record<string, string>, colorPref?: string) => void;
  setQty: (key: string, qty: number) => void;
  setOptions: (key: string, options: Record<string, string>) => void;
  setColor: (key: string, colorPref: string) => void;
  removeLine: (key: string) => void;
  undoRemove: () => void;
  setPlanStep: (n: number) => void;
  clearCart: () => void;
};

const sameOptions = (a?: Record<string, string>, b?: Record<string, string>) => JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});
const newKey = () => Math.random().toString(36).slice(2, 10);

/** Only non-sensitive planning data is persisted: no names, phones, emails or addresses. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      event: {},
      lines: [],
      planStep: 0,
      setEvent: (p) => set((s) => ({ event: { ...s.event, ...p } })),
      dismissAdded: () => set({ lastAdded: undefined }),
      addLine: (slug, qty = 1, options, colorPref) =>
        set((s) => {
          const lastAdded = { slug, qty, at: Date.now() };
          const i = s.lines.findIndex((l) => l.slug === slug && sameOptions(l.options, options));
          if (i >= 0) {
            const lines = [...s.lines];
            lines[i] = { ...lines[i], qty: lines[i].qty + qty, colorPref: colorPref ?? lines[i].colorPref };
            return { lines, lastAdded };
          }
          return { lines: [...s.lines, { key: newKey(), slug, qty, options, colorPref }], lastAdded };
        }),
      setQty: (key, qty) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(999, qty)) } : l)) })),
      setOptions: (key, options) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, options } : l)) })),
      setColor: (key, colorPref) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, colorPref } : l)) })),
      removeLine: (key) =>
        set((s) => {
          const index = s.lines.findIndex((l) => l.key === key);
          if (index < 0) return {};
          return { lines: s.lines.filter((l) => l.key !== key), lastRemoved: { line: s.lines[index], index } };
        }),
      undoRemove: () =>
        set((s) => {
          if (!s.lastRemoved) return {};
          const lines = [...s.lines];
          lines.splice(Math.min(s.lastRemoved.index, lines.length), 0, s.lastRemoved.line);
          return { lines, lastRemoved: undefined };
        }),
      setPlanStep: (n) => set({ planStep: n }),
      clearCart: () => set({ lines: [], lastRemoved: undefined }),
    }),
    { name: "gzm-my-event-v1", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ event: s.event, lines: s.lines, planStep: s.planStep }) },
  ),
);

/** Contact details live in memory only, so they survive a language switch but never hit storage. */
export type ContactDraft = {
  name: string;
  reply: "text" | "call" | "email";
  phone: string;
  email: string;
  language: "en" | "es";
  address: string;
  setupNotes: string;
  notes: string;
  ack: boolean;
  /** Typed electronic signature for the rental agreement. Memory only. */
  signature: string;
};
export const useContactDraft = create<{ draft: ContactDraft; setDraft: (p: Partial<ContactDraft>) => void; reset: () => void }>((set) => ({
  draft: { name: "", reply: "text", phone: "", email: "", language: "en", address: "", setupNotes: "", notes: "", ack: false, signature: "" },
  setDraft: (p) => set((s) => ({ draft: { ...s.draft, ...p } })),
  reset: () => set((s) => ({ draft: { ...s.draft, name: "", phone: "", email: "", address: "", setupNotes: "", notes: "", ack: false, signature: "" } })),
}));

/** True after the client has read localStorage. Avoids hydration mismatches. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

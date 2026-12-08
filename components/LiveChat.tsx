"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MapPin, MessageCircle, Phone, Send, X } from "lucide-react";
import { fetchChat, sendChat, startChat, type ChatMsg, type ChatSession } from "@/lib/api";
import { Assistant } from "./Assistant";
import { useOpenStatus, useStores } from "@/lib/useStore";
import { SITE } from "@/lib/site";

const KEY = "mp-chat-session";

function loadSession(): ChatSession | null {
  try {
    const v = localStorage.getItem(KEY);
    return v ? (JSON.parse(v) as ChatSession) : null;
  } catch {
    return null;
  }
}
function saveSession(s: ChatSession | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* private mode: the chat lasts until the tab closes */ }
}

/**
 * Live chat with the store the visitor picks. Messages go straight to that
 * store's staff in the shop's system, and their replies appear here. The
 * conversation is remembered on this device, so it survives page changes.
 */
export function LiveChat() {
  const { stores } = useStores();
  const status = useOpenStatus();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"ai" | "store">("ai");
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [closed, setClosed] = useState(false);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [form, setForm] = useState({ storeId: "", name: "", contact: "" });
  const last = useRef<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => setSession(loadSession()), []);
  // Other parts of the site (e.g. "Ask about this phone") open the store chat
  // with a question already written.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const msg = (e as CustomEvent<{ message?: string }>).detail?.message;
      setMode("store");
      setOpen(true);
      if (msg) setText(msg);
    };
    window.addEventListener("mp-open-chat", onOpen);
    return () => window.removeEventListener("mp-open-chat", onOpen);
  }, []);
  useEffect(() => {
    if (!form.storeId && stores.length) setForm((f) => ({ ...f, storeId: stores[0].id }));
  }, [stores, form.storeId]);

  const pull = useCallback(async (s: ChatSession) => {
    try {
      const r = await fetchChat(s, last.current);
      setClosed(r.status === "closed");
      if (r.messages.length) {
        last.current = r.messages[r.messages.length - 1].at;
        setMessages((m) => {
          const seen = new Set(m.map((x) => x.id));
          return [...m, ...r.messages.filter((x) => !seen.has(x.id))];
        });
        const fromStaff = r.messages.filter((x) => x.sender === "staff").length;
        if (!openRef.current && fromStaff) setUnread((u) => u + fromStaff);
      }
    } catch (e) {
      const msg = (e as Error).message;
      if (/ended/i.test(msg)) {
        saveSession(null);
        setSession(null);
        setMessages([]);
        last.current = null;
      }
    }
  }, []);

  // Fast while the panel is open, slow in the background (for the badge).
  useEffect(() => {
    if (!session) return;
    void pull(session);
    const t = setInterval(() => void pull(session), open ? 3500 : 20000);
    return () => clearInterval(t);
  }, [session, open, pull]);

  useEffect(() => {
    if (open) setUnread(0);
    if (open && (session || unread > 0)) setMode("store");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length, open]);

  const begin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.storeId || !form.name.trim() || !text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const s = await startChat(form.storeId, form.name.trim(), form.contact.trim(), text.trim());
      saveSession(s);
      last.current = null;
      setMessages([]);
      setText("");
      setSession(s);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    if (!session || !text.trim()) return;
    const body = text.trim();
    setBusy(true);
    setError(null);
    try {
      await sendChat(session, body);
      setText("");
      await pull(session);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const endChat = () => {
    saveSession(null);
    setSession(null);
    setMessages([]);
    last.current = null;
  };

  const storeName = session?.store_name ?? stores.find((s) => s.id === form.storeId)?.name ?? SITE.name;

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Chat with us"}
        className="chat-fab fixed bottom-5 right-5 z-[60] grid h-14 w-14 place-items-center rounded-full bg-brand-orange text-white shadow-xl shadow-brand-orange/40 outline-none focus-visible:ring-4 focus-visible:ring-brand-orange/40"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
      >
        {!open && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brand-orange/40 [animation-duration:2.5s]" />}
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {unread > 0 && !open && (
          <span className="absolute -right-1 -top-1 grid h-6 min-w-[1.5rem] place-items-center rounded-full bg-brand-red px-1 text-xs font-bold">{unread}</span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Live chat"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="chat-panel fixed inset-x-3 bottom-24 z-[60] flex flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:right-5 sm:w-[23rem]"
          >
            <header className="relative shrink-0 overflow-hidden bg-brand-navy px-5 pb-3 pt-4 text-white">
              <div aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-blue/60 blur-2xl" />
              <p className="h-display relative text-lg">{mode === "ai" ? "How can we help?" : storeName}</p>
              <p className="relative mt-1 flex items-center gap-1.5 text-xs text-white/70">
                <span className={`h-2 w-2 rounded-full ${status?.open ? "bg-emerald-400" : "bg-slate-400"}`} />
                {status?.open ? "We're in the shop now." : "We're closed now — we'll reply when we open."}
              </p>
              <div role="tablist" className="relative mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1">
                {([["ai", "Instant answers"], ["store", "Talk to the store"]] as const).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={mode === k}
                    onClick={() => setMode(k)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${mode === k ? "bg-white text-brand-navy" : "text-white/75 hover:text-white"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </header>

            {mode === "ai" ? (
              <Assistant onHandoff={() => setMode("store")} />
            ) : !session ? (
              <form onSubmit={begin} className="min-h-0 space-y-3 overflow-y-auto p-5">
                <p className="text-sm text-slate-600">Ask about a repair, a print job or anything in stock. A real person at the store answers.</p>
                {stores.length > 1 && (
                  <label className="block">
                    <span className="label flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Store</span>
                    <select value={form.storeId} onChange={(e) => setForm({ ...form, storeId: e.target.value })} className="field !py-2.5">
                      {stores.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}{s.address_line1 ? ` — ${s.address_line1}` : ""}</option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="block">
                  <span className="label">Your name</span>
                  <input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field !py-2.5" autoComplete="name" />
                </label>
                <label className="block">
                  <span className="label">Phone or email <span className="font-normal text-slate-400">(optional)</span></span>
                  <input maxLength={120} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} className="field !py-2.5" autoComplete="tel" />
                </label>
                <label className="block">
                  <span className="label">Message</span>
                  <textarea required rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="field resize-none !py-2.5" placeholder="e.g. How much for an iPhone 13 screen?" />
                </label>
                {error && <p className="text-sm text-brand-red">{error}</p>}
                <button type="submit" disabled={busy || !stores.length} className="btn-primary w-full">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Start chat
                </button>
                <a href={SITE.phoneHref} className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-blue">
                  <Phone className="h-3.5 w-3.5" /> Or call {SITE.phone}
                </a>
              </form>
            ) : (
              <>
                <div className="min-h-[6rem] flex-1 space-y-2.5 overflow-y-auto bg-slate-50 p-4">
                  {messages.map((m) =>
                    m.sender === "system" ? (
                      <p key={m.id} className="text-center text-xs text-slate-400">{m.body}</p>
                    ) : (
                      <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.sender === "visitor" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${m.sender === "visitor" ? "rounded-br-md bg-brand-blue text-white" : "rounded-bl-md bg-white text-slate-800 shadow-sm"}`}>
                          {m.sender === "staff" && <p className="mb-0.5 text-[11px] font-bold text-brand-orange">{m.staff ?? "Store"}</p>}
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                        </div>
                      </motion.div>
                    ),
                  )}
                  {messages.length > 0 && messages.every((m) => m.sender !== "staff") && (
                    <p className="pt-1 text-center text-xs text-slate-400">Sent to {storeName}. Someone will reply here shortly.</p>
                  )}
                  <div ref={end} />
                </div>
                <div className="shrink-0 border-t border-slate-200 p-3">
                  {error && <p className="mb-2 text-xs text-brand-red">{error}</p>}
                  <div className="flex items-end gap-2">
                    <textarea
                      rows={1}
                      maxLength={2000}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void send();
                        }
                      }}
                      placeholder={closed ? "Send a message to reopen the chat" : "Type a message…"}
                      aria-label="Message"
                      className="max-h-28 min-h-[2.75rem] flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
                    />
                    <button type="button" onClick={() => void send()} disabled={busy || !text.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-orange text-white disabled:opacity-50">
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </button>
                  </div>
                  <button type="button" onClick={endChat} className="mt-2 w-full text-center text-xs text-slate-400 hover:text-slate-600">End chat on this device</button>
                </div>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Send, Sparkles } from "lucide-react";
import { askAssistant } from "@/lib/api";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const KEY = "mp-assistant";
const SUGGESTIONS = ["What are your hours?", "How much is a B&W copy?", "Do you fix iPhone screens?", "Can I pick up an order in store?"];

/**
 * Instant answers from the shop's own AI assistant, which reads the store's
 * hours, price board and shop live. For anything it can't answer, the visitor
 * is pointed to the "Talk to the store" tab — a real person.
 */
export function Assistant({ onHandoff }: { onHandoff: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const v = sessionStorage.getItem(KEY);
      if (v) setMsgs(JSON.parse(v) as Msg[]);
    } catch { /* fresh conversation */ }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-20)));
    } catch { /* fine */ }
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: question }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setText("");
    setBusy(true);
    setError(null);
    try {
      await askAssistant(history, (soFar) =>
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: soFar }]),
      );
    } catch (e) {
      setMsgs((m) => m.slice(0, -1));
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="min-h-[6rem] flex-1 space-y-2.5 overflow-y-auto bg-slate-50 p-4">
        {msgs.length === 0 && (
          <div className="text-sm text-slate-600">
            <p className="flex items-center gap-2 font-semibold text-brand-navy"><Sparkles className="h-4 w-4 text-brand-orange" /> Instant answers, any time</p>
            <p className="mt-1">Ask about hours, prices, repairs, printing or your order.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => void ask(s)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-blue hover:text-brand-blue">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-sm ${m.role === "user" ? "rounded-br-md bg-brand-blue text-white" : "rounded-bl-md bg-white text-slate-800 shadow-sm"}`}>
              {m.role === "assistant" && <p className="mb-0.5 flex items-center gap-1 text-[11px] font-bold text-brand-orange"><Sparkles className="h-3 w-3" /> Assistant</p>}
              {m.content ? <p className="whitespace-pre-wrap break-words">{m.content}</p> : <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
            </div>
          </motion.div>
        ))}
        {msgs.length > 1 && !busy && (
          <p className="pt-1 text-center text-xs text-slate-400">
            Need a person?{" "}
            <button type="button" onClick={onHandoff} className="font-semibold text-brand-blue hover:underline">Talk to the store</button>
          </p>
        )}
        <div ref={end} />
      </div>
      <div className="shrink-0 border-t border-slate-200 p-3">
        {error && <p className="mb-2 text-xs text-brand-red">{error}</p>}
        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            maxLength={600}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void ask(text);
              }
            }}
            aria-label="Ask the assistant"
            placeholder="Ask a question…"
            className="max-h-28 min-h-[2.75rem] flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
          />
          <button type="button" onClick={() => void ask(text)} disabled={busy || !text.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-orange text-white disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-400">AI answers can be wrong — the store confirms prices and times.</p>
      </div>
    </>
  );
}

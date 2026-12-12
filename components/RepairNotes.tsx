"use client";

import { useState } from "react";
import { Loader2, MessageSquare } from "lucide-react";
import { sendRepairNote, type RepairMessage } from "@/lib/api";

/** Notes about a repair between the customer and the store, and a box to write back. */
export function RepairNotes({ reference, contact, initial, canWrite }: {
  reference: string; contact: string; initial: RepairMessage[]; canWrite: boolean;
}) {
  const [messages, setMessages] = useState(initial);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!canWrite && messages.length === 0) return null;
  const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const send = async () => {
    const text = body.trim();
    if (text.length < 2) return;
    setBusy(true); setMsg(null);
    try {
      setMessages(await sendRepairNote(reference, contact.trim(), text));
      setBody(""); setMsg({ ok: true, text: "Sent. The store will get back to you." });
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setMsg({ ok: false, text: /couldn't find|closed|several notes|under 600|Write your note/i.test(m) ? m : "That didn't send. Please try again, or call the store." });
    } finally { setBusy(false); }
  };
  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <h3 className="flex items-center gap-2 font-bold text-brand-navy"><MessageSquare className="h-4 w-4 text-brand-orange" /> Notes about this repair</h3>
      {messages.length > 0 && (
        <ul className="mt-3 space-y-2">
          {messages.map((m, i) => (
            <li key={i} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${m.from === "you" ? "ml-auto bg-slate-100" : "bg-brand-blue/5"}`}>
              <p className="whitespace-pre-wrap text-slate-800">{m.body}</p>
              <p className="mt-1 text-xs text-slate-500">{m.from === "you" ? "You" : "The store"} · {when(m.at)}</p>
            </li>
          ))}
        </ul>
      )}
      {canWrite && (
        <div className="mt-3 space-y-2">
          <label className="block">
            <span className="sr-only">Your note to the store</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={600} rows={3}
              placeholder="Answer the store's question, or tell them something about your repair" className="field" />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={send} disabled={busy || body.trim().length < 2} className="btn-primary !px-5 !py-2.5 disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send to the store
            </button>
            {msg && <span role="status" className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { answerQuote, viewQuote, type QuoteView } from "@/lib/api";

const money = (n: number) => `$${Number(n).toFixed(2)}`;

/** The customer's side of "it needs more work": the new price, approve or decline. */
export function QuoteClient() {
  const token = (useSearchParams().get("t") ?? "").slice(0, 64);
  const [q, setQ] = useState<QuoteView | null | undefined>(undefined);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!/^[0-9a-f]{64}$/.test(token)) return setQ(null);
    viewQuote(token).then(setQ).catch(() => setQ(null));
  }, [token]);

  const answer = async (approve: boolean) => {
    setBusy(true); setError(null);
    try { setQ(await answerQuote(token, approve, note.trim() || null)); }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Please call us."); }
    finally { setBusy(false); }
  };

  if (q === undefined) return <div className="mx-auto h-64 max-w-xl animate-pulse rounded-[28px] bg-slate-100" />;
  if (q === null) return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white p-8 shadow-card">
      <h2 className="h-display text-2xl text-brand-navy">This link isn&rsquo;t right</h2>
      <p className="mt-2 text-slate-600">Please use the link from your email or text exactly as it was sent, or give us a call.</p>
    </div>
  );
  const call = q.phone ? <> Questions? Call us on <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className="font-semibold underline">{q.phone}</a>.</> : null;
  return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <p className="text-sm text-slate-500">{q.store} · ticket {q.reference}</p>
      <h2 className="h-display mt-1 text-2xl text-brand-navy">
        {q.status === "approved" ? "Thank you — approved" : q.status === "declined" ? "Declined — thanks for letting us know"
          : q.status === "pending" ? `Hi ${q.first_name || "there"}, we need your OK` : "This link is no longer active"}
      </h2>
      <div className="mt-4 rounded-2xl bg-slate-50 p-4">
        <p className="text-sm text-slate-500">{q.device ? `Your ${q.device}` : "Your phone"} needs more than we first said:</p>
        <p className="mt-1 text-slate-800">&ldquo;{q.note}&rdquo;</p>
        <p className="mt-3 flex items-baseline gap-3">
          <span className="text-slate-400 line-through">{money(q.price_before)}</span>
          <span className="text-3xl font-extrabold text-slate-900">{money(q.price_after)}</span>
          <span className="text-xs text-slate-500">plus tax where it applies</span>
        </p>
      </div>
      {q.status === "pending" && (
        <>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1000} placeholder="Anything to tell us? (optional)"
            className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          {error && <p className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button type="button" disabled={busy} onClick={() => answer(true)} className="btn-primary !py-3">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />} Approve {money(q.price_after)}
            </button>
            <button type="button" disabled={busy} onClick={() => answer(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-4 py-3 font-semibold text-slate-700">
              <XCircle className="h-5 w-5" /> Decline
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500">We won&rsquo;t do the extra work until you approve. If you decline, we&rsquo;ll call you about the options.</p>
        </>
      )}
      {q.status === "approved" && <p className="mt-4 text-slate-700">We&rsquo;ll carry on and let you know when it&rsquo;s ready.{call}</p>}
      {q.status === "declined" && <p className="mt-4 text-slate-700">We&rsquo;ll be in touch about what happens next.{call}</p>}
      {(q.status === "expired" || q.status === "cancelled") && <p className="mt-4 text-slate-700">The price may have changed since this was sent.{call}</p>}
    </div>
  );
}

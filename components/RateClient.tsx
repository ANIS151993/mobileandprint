"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { submitRating, viewRating, type RateView } from "@/lib/api";

const WORDS = ["", "Poor", "Not great", "OK", "Good", "Excellent"];

/** "How did we do?" — the star tapped in the email is saved when the page opens; then an optional comment. */
export function RateClient() {
  const params = useSearchParams();
  const token = (params.get("t") ?? "").slice(0, 64);
  const preset = /^[1-5]$/.test(params.get("s") ?? "") ? Number(params.get("s")) : null;
  const [v, setV] = useState<RateView | null | undefined>(undefined);
  const [score, setScore] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [sentComment, setSentComment] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const once = useRef(false);

  const send = async (s: number, c: string | null) => {
    setBusy(true); setError(null);
    try { const r = await submitRating(token, s, c); setV(r); if (c) setSentComment(true); }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (!/^[0-9a-f]{64}$/.test(token)) return setV(null);
    viewRating(token).then((r) => {
      setV(r);
      setScore(r?.score ?? preset);
      if (r?.comment) setSentComment(true);
      if (r && r.open && r.score == null && preset && !once.current) { once.current = true; void send(preset, null); }
    }).catch(() => setV(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (v === undefined) return <div className="mx-auto h-64 max-w-xl animate-pulse rounded-[28px] bg-slate-100" />;
  if (v === null) return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white p-8 shadow-card">
      <h2 className="h-display text-2xl text-brand-navy">This link isn&rsquo;t right</h2>
      <p className="mt-2 text-slate-600">Please use the link from your email exactly as it was sent.</p>
    </div>
  );
  if (!v.open) return <p className="mx-auto max-w-xl text-slate-600">This link has expired. Thank you anyway!</p>;
  return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <h2 className="h-display text-2xl text-brand-navy">{v.score ? "Thank you!" : "How did we do?"}</h2>
      <p className="mt-1 text-sm text-slate-600">{v.device ? `Your ${v.device} repair` : v.order ? `Your order ${v.order}` : "Your visit"}</p>
      <div className="mt-4 flex gap-1.5" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={score === n} aria-label={`${n} of 5 — ${WORDS[n]}`} disabled={busy}
            onClick={() => { setScore(n); void send(n, sentComment ? null : comment.trim() || null); }}
            className={`h-12 w-12 rounded-xl text-3xl transition hover:scale-110 ${score != null && n <= score ? "text-amber-500" : "text-slate-200"}`}>★</button>
        ))}
      </div>
      {score != null && <p className="mt-1 text-sm font-semibold text-slate-700">{WORDS[score]}</p>}
      {error && <p className="mt-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {v.score != null && (
        <>
          {sentComment ? (
            <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Thanks — the team will read what you wrote.</p>
          ) : (
            <div className="mt-4">
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={1000}
                placeholder={v.score <= 3 ? "Sorry it wasn't better. What went wrong? A manager will read this." : "Anything you'd like to tell us? (optional)"}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <button type="button" disabled={busy || !comment.trim()} onClick={() => send(v.score!, comment.trim())} className="btn-primary mt-2 !py-2">Send</button>
            </div>
          )}
          {v.google_url && (
            <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-600">
              Would you share your experience on Google too? It helps people downtown find us.{" "}
              <a href={v.google_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-blue underline">Leave a Google review</a>
            </p>
          )}
        </>
      )}
    </div>
  );
}

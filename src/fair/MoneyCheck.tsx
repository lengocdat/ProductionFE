"use client";
import { useState } from "react";
import { NOTES, parseVnd, vnd } from "./data";
import { usd, useUsdRate } from "./useUsdRate";
import ShowCard from "./ShowCard";
import { useSettled, useView } from "./track";

const short = (v: number) => (v >= 1000 ? `${v / 1000}k` : String(v));

export default function MoneyCheck() {
  const [count, setCount] = useState<Record<number, number>>({});
  const [amount, setAmount] = useState("");
  const rate = useUsdRate();

  const total = NOTES.reduce((s, n) => s + n.value * (count[n.value] ?? 0), 0);
  const add = (v: number, d: number) => setCount(c => ({ ...c, [v]: Math.max(0, (c[v] ?? 0) + d) }));
  const parsed = parseVnd(amount);
  const has = (v: number) => (count[v] ?? 0) > 0;
  // One warning per look-alike pair, even when both notes of the pair are in the pile.
  const warn = NOTES.filter(n => n.lookalike && has(n.value) && !(has(n.lookalike) && n.value < n.lookalike));

  useView("money");
  useSettled("fair_convert", parsed.value > 0 ? "used" : null);
  useSettled("fair_count", total > 0 ? "used" : null);

  return (
    <div className="space-y-4">
      <section className="fp-card p-5">
        <label htmlFor="amt" className="mb-2 block text-sm font-medium">Convert a price</label>
        <input id="amt" className="fp-input fp-num" placeholder="e.g. 150k or 150,000" value={amount} onChange={e => setAmount(e.target.value)} />
        {parsed.value > 0 && (
          <p className="fp-num mt-3 text-2xl font-semibold">
            {vnd(parsed.value)} <span className="text-[color:var(--fp-muted)]">≈ {usd(parsed.value, rate.vndPerUsd)}</span>
          </p>
        )}
        {parsed.assumedThousands && <p className="mt-1 text-xs text-[color:var(--fp-muted)]">Read as thousands, the way prices are usually said.</p>}
      </section>

      <section className="fp-card p-5">
        <h2 className="text-base font-semibold">Count the notes you are handing over</h2>
        <p className="mt-1 text-sm text-[color:var(--fp-muted)]">Tap a note each time you put one down. Check the printed number, not the colour.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {NOTES.map(n => {
            const c = count[n.value] ?? 0;
            return (
              <div key={n.value} className="flex items-stretch overflow-hidden rounded-xl border border-[color:var(--fp-line)]">
                <button type="button" onClick={() => add(n.value, 1)} className="flex flex-1 items-center gap-3 p-3 text-left" aria-label={`Add one ${n.value.toLocaleString("en-US")} dong note`}>
                  <span className="h-9 w-3 rounded" style={{ background: n.swatch }} aria-hidden />
                  <span>
                    <span className="fp-num block text-lg font-semibold">{short(n.value)}</span>
                    <span className="block text-[11px] text-[color:var(--fp-muted)]">{n.colour}</span>
                  </span>
                  {c > 0 && <span className="fp-num ml-auto rounded-full bg-[color:var(--fp-brand)] px-2 text-sm text-white">×{c}</span>}
                </button>
                {c > 0 && (
                  <button type="button" onClick={() => add(n.value, -1)} className="border-l border-[color:var(--fp-line)] px-3 text-lg" aria-label={`Remove one ${n.value.toLocaleString("en-US")} dong note`}>−</button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-end justify-between rounded-2xl bg-[color:var(--fp-brand-soft)] p-4">
          <div>
            <p className="text-sm text-[color:var(--fp-muted)]">You are paying</p>
            <p className="fp-num text-3xl font-semibold tracking-tight">{vnd(total)}</p>
            <p className="fp-num text-sm text-[color:var(--fp-muted)]">≈ {usd(total, rate.vndPerUsd)}</p>
          </div>
          {total > 0 && <button type="button" className="fp-chip" onClick={() => setCount({})}>Clear</button>}
        </div>

        {warn.length > 0 && (
          <div role="status" className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[15px] text-amber-900">
            {warn.map(n => (
              <p key={n.value}>
                <strong>{short(n.value)}</strong> looks a lot like <strong>{short(n.lookalike!)}</strong>. Read the number on each note before you hand it over.
              </p>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-[color:var(--fp-muted)]">
          {rate.live ? `Mid-market rate ${Math.round(rate.vndPerUsd).toLocaleString("en-US")} ₫ per $1 (${rate.date}).` : `Approximate rate ${rate.vndPerUsd.toLocaleString("en-US")} ₫ per $1.`} Money changers and banks pay a little less.
        </p>
      </section>

      <ShowCard id="total" title="Ask for the total" vi="Tổng cộng bao nhiêu tiền ạ? Viết ra giúp em được không?" en="How much is it in total? Could you write it down for me?" />

      <section className="fp-card space-y-2 p-5 text-[15px] leading-relaxed">
        <h2 className="text-base font-semibold">The note-swap trick</h2>
        <p>The 20,000 and 500,000 notes are both blue, and the 10,000 and 200,000 notes are both brown-orange. In a hurry, or in a dark market, a seller can take a big note and say you gave a small one.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Keep big notes (200k, 500k) in a separate pocket from small ones.</li>
          <li>Say the amount out loud as you hand it over: &ldquo;five hundred thousand&rdquo;.</li>
          <li>Wait for your change before you walk away.</li>
        </ul>
      </section>
    </div>
  );
}

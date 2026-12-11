"use client";
import { useMemo, useState } from "react";
import { busyFare, CITIES, type CityId, judge, meterFare, parseVnd, vnd } from "./data";
import { usd, useUsdRate } from "./useUsdRate";
import ShowCard from "./ShowCard";
import { useSettled, useView } from "./track";

const TONE = {
  fair: "bg-emerald-50 border-emerald-300 text-emerald-900",
  high: "bg-amber-50 border-amber-300 text-amber-900",
  over: "bg-orange-50 border-orange-300 text-orange-900",
  ripoff: "bg-red-50 border-red-300 text-red-900",
} as const;

export default function TaxiCheck({ city: startCity = "hcm", km: startKm = "" }: { city?: CityId; km?: string }) {
  const [cityId, setCityId] = useState<CityId>(startCity);
  const [km, setKm] = useState(startKm);
  const [quote, setQuote] = useState("");
  const { vndPerUsd } = useUsdRate();
  const city = CITIES.find(c => c.id === cityId)!;

  const kmNum = parseFloat(km.replace(",", "."));
  const fair = kmNum > 0 && kmNum < 300 ? meterFare(city.tariff, kmNum) : 0;
  const parsed = useMemo(() => parseVnd(quote), [quote]);
  const verdict = fair && parsed.value > 0 ? judge(parsed.value, fair) : null;

  useView("taxi");
  // A route page opens with the fare filled in; only count it once the visitor changes something.
  const touched = km !== startKm || cityId !== startCity || quote !== "";
  useSettled("fair_fare", fair && touched ? cityId : null);
  useSettled("fair_verdict", verdict?.level);

  return (
    <div className="space-y-4">
      <section className="fp-card space-y-5 p-5">
        <div>
          <p className="mb-2 text-sm font-medium">City</p>
          <div className="flex flex-wrap gap-2">
            {CITIES.map(c => (
              <button key={c.id} type="button" className="fp-chip" aria-pressed={c.id === cityId} onClick={() => setCityId(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="km" className="mb-2 block text-sm font-medium">Distance (km)</label>
          <input id="km" className="fp-input fp-num" inputMode="decimal" placeholder="e.g. 8" value={km} onChange={e => setKm(e.target.value)} />
          <div className="mt-2 flex flex-wrap gap-2">
            {city.routes.map(r => (
              <button key={r.id} type="button" className="fp-chip text-left text-[13px]" onClick={() => setKm(String(r.km))}>
                {r.label} <span className="text-[color:var(--fp-muted)]">≈{r.km} km</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-[color:var(--fp-muted)]">
            Don&apos;t know the distance? Ask Google Maps for driving directions and copy the km.
          </p>
        </div>

        {fair > 0 && (
          <div className="rounded-2xl bg-[color:var(--fp-brand-soft)] p-4">
            <p className="text-sm text-[color:var(--fp-muted)]">Fair metered fare (4-seat taxi)</p>
            <p className="fp-num text-3xl font-semibold tracking-tight">{vnd(fair)}</p>
            <p className="fp-num text-sm text-[color:var(--fp-muted)]">
              about {usd(fair, vndPerUsd)} · up to {vnd(busyFare(fair))} in heavy traffic
            </p>
          </div>
        )}

        <div>
          <label htmlFor="quote" className="mb-2 block text-sm font-medium">What price were you told? (optional)</label>
          <input id="quote" className="fp-input fp-num" inputMode="text" placeholder="e.g. 500k or 500,000" value={quote} onChange={e => setQuote(e.target.value)} />
          {parsed.assumedThousands && (
            <p className="mt-1 text-xs text-[color:var(--fp-muted)]">Read as {vnd(parsed.value)}: prices are usually said in thousands.</p>
          )}
        </div>

        {verdict && (
          <div role="status" className={`rounded-2xl border p-4 ${TONE[verdict.level]}`}>
            <p className="text-xl font-semibold">
              {verdict.title}
              <span className="fp-num ml-2 text-base font-normal">{(parsed.value / fair).toFixed(1)}× the meter</span>
            </p>
            <p className="mt-1 text-[15px]">{verdict.advice}</p>
          </div>
        )}
      </section>

      <ShowCard
        id="driver"
        title="Show this to the driver"
        vi="Anh ơi, bật đồng hồ tính tiền giúp em nhé. Cảm ơn anh!"
        en="Please turn on the meter. Thank you!"
      />

      <section className="fp-card space-y-2 p-5 text-[15px] leading-relaxed">
        <h2 className="text-base font-semibold">Avoid the common taxi tricks</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>At airports, skip people who walk up to offer a ride. Use the official taxi queue or book in an app.</li>
          <li>Grab and Green SM show the price before you get in, so there is nothing to argue about.</li>
          <li>Airport entry fees, tolls and late-night surcharges are not included above.</li>
        </ul>
        <p className="pt-1 text-xs text-[color:var(--fp-muted)]">
          Fares: <a className="underline" href={city.source.url} target="_blank" rel="noopener noreferrer">{city.source.label}</a> (published {city.source.date}, the latest we could find). Today&apos;s fares may be a little higher; the Green SM app shows the current price. Route distances are approximate.
        </p>
      </section>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { FALLBACK_USD_RATE } from "./data";

type Rate = { vndPerUsd: number; live: boolean; date?: string };

/** Mid-market USD→VND from a free public feed; falls back to an approximate constant. */
export function useUsdRate(): Rate {
  const [rate, setRate] = useState<Rate>({ vndPerUsd: FALLBACK_USD_RATE, live: false });
  useEffect(() => {
    let off = false;
    fetch("https://open.er-api.com/v6/latest/USD")
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then((j: { rates?: { VND?: number }; time_last_update_utc?: string }) => {
        const v = j.rates?.VND;
        if (!off && v && v > 10_000 && v < 60_000)
          setRate({ vndPerUsd: v, live: true, date: j.time_last_update_utc?.slice(5, 16) });
      })
      .catch(() => {});
    return () => { off = true; };
  }, []);
  return rate;
}

export const usd = (vnd: number, rate: number) => {
  const d = vnd / rate;
  return `$${d < 10 ? d.toFixed(2) : Math.round(d).toLocaleString("en-US")}`;
};

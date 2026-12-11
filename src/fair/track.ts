"use client";
import { useEffect } from "react";

// Anonymous daily counters (backend whitelist: internal/room/metric.go). No cookie, no id, and
// never what the visitor typed. Each key counts once per page load, so fare ÷ view reads as
// "share of visits that used the tool".
const sent = new Set<string>();

export function track(event: string, variant = "", key = `${event}:${variant}`): void {
  if (sent.has(key)) return;
  sent.add(key);
  void fetch("/api/v1/room/metric", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, variant }),
    keepalive: true,
  }).then(r => r.text()) // read the body, or the browser keeps the request open
    .catch(() => undefined); // best effort: a lost count must never get in the visitor's way
}

/** Which kind of site sent the visitor. Only the category leaves the browser, never the address. */
function source(): string {
  let host = "";
  try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* treat as direct */ }
  if (!host || host === location.hostname) return "direct";
  const on = (...names: string[]) => names.some(n => host === n || host.endsWith(`.${n}`));
  if (on("chatgpt.com", "claude.ai", "perplexity.ai", "gemini.google.com", "copilot.microsoft.com")) return "ai";
  if (on("reddit.com") || host === "com.reddit.frontpage") return "reddit";
  if (on("facebook.com", "instagram.com", "threads.net", "threads.com", "tiktok.com", "youtube.com", "t.co", "x.com")) return "social";
  if (/(^|\.)google\.[a-z.]+$/.test(host) || on("bing.com", "duckduckgo.com", "search.yahoo.com", "ecosia.org", "search.brave.com")) return "search";
  return "other";
}

export function useView(page: "taxi" | "money"): void {
  useEffect(() => {
    track("fair_view", page);
    track("fair_from", source(), "fair_from");
  }, [page]);
}

/** Counts the first value that stays put, so typing "5", "50", "500" is one answer, not three. */
export function useSettled(event: string, variant: string | null | undefined): void {
  useEffect(() => {
    if (!variant) return;
    const t = setTimeout(() => track(event, variant, event), 1500);
    return () => clearTimeout(t);
  }, [event, variant]);
}

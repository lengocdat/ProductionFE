// Every number here must come from a published source; the source and its date are shown on the page.

export type CityId = "hcm" | "hanoi" | "danang";

export type Tariff = {
  /** Fare covering the first `openKm` km. */
  open: number;
  openKm: number;
  /** Per-km price after the opening km, up to km 12. */
  toKm12: number;
  /** Per-km price from km 12 to km 25. */
  toKm25: number;
  /** Per-km price after km 25. */
  after25: number;
};

/** `slug` is the public address /taxi/<slug>; keep it stable once search engines know it. */
export type Route = { id: string; slug: string; from: string; to: string; label: string; km: number };

export type City = {
  id: CityId;
  name: string;
  tariff: Tariff;
  source: { label: string; url: string; date: string };
  routes: Route[];
};

// Green SM "Car" (standard 4-seat electric taxi), read from Green SM's own pages on 2026-11-26
// and re-read on 2026-12-11 (same numbers). `date` is the article's own date: no newer tariff was found.
// Route distances are approximate road distances; the page tells people to check Google Maps.
export const CITIES: City[] = [
  {
    id: "hcm",
    name: "Ho Chi Minh City",
    tariff: { open: 30_500, openKm: 2, toKm12: 15_200, toKm25: 14_700, after25: 13_300 },
    source: { label: "Green SM taxi fares, Ho Chi Minh City", url: "https://www.greensm.com/vn-vi/news/bang-gia-xe-taxi-sai-gon", date: "1 Feb 2025" },
    routes: [
      { id: "sgn-d1", slug: "tan-son-nhat-airport-to-ben-thanh", from: "Tan Son Nhat Airport", to: "Ben Thanh Market", label: "Tan Son Nhat Airport → Ben Thanh Market (District 1)", km: 8 },
      { id: "sgn-bv", slug: "tan-son-nhat-airport-to-bui-vien", from: "Tan Son Nhat Airport", to: "Bui Vien Street", label: "Tan Son Nhat Airport → Bui Vien Street", km: 8.5 },
    ],
  },
  {
    id: "hanoi",
    name: "Hanoi",
    tariff: { open: 30_500, openKm: 2, toKm12: 14_700, toKm25: 13_800, after25: 11_900 },
    source: { label: "Green SM taxi fares, Hanoi", url: "https://www.greensm.com/vn-vi/news/bang-gia-xe-taxi-ha-noi", date: "25 Feb 2025" },
    routes: [
      { id: "han-oq", slug: "noi-bai-airport-to-hanoi-old-quarter", from: "Noi Bai Airport", to: "Hanoi Old Quarter", label: "Noi Bai Airport → Old Quarter / Hoan Kiem Lake", km: 28 },
    ],
  },
  {
    id: "danang",
    name: "Da Nang",
    tariff: { open: 30_500, openKm: 2, toKm12: 15_300, toKm25: 14_000, after25: 13_000 },
    source: { label: "Green SM taxi fares (Hanoi, Da Nang, HCMC)", url: "https://www.greensm.com/vn-vi/news/gia-taxi-xanh-sm-bao-nhieu", date: "26 Jun 2023" },
    routes: [
      { id: "dad-mk", slug: "da-nang-airport-to-my-khe-beach", from: "Da Nang Airport", to: "My Khe Beach", label: "Da Nang Airport → My Khe Beach", km: 6 },
      { id: "dad-ha", slug: "da-nang-airport-to-hoi-an", from: "Da Nang Airport", to: "Hoi An", label: "Da Nang Airport → Hoi An Old Town", km: 30 },
    ],
  },
];

export const ROUTES = CITIES.flatMap(city => city.routes.map(route => ({ city, route })));

/** Upper end shown for heavy traffic: the same 1.25× that `judge` still calls fair. */
export const busyFare = (fare: number) => Math.round((fare * 1.25) / 1000) * 1000;

/** Metered fare in VND for `km` kilometres, rounded to the nearest 1,000. */
export function meterFare(t: Tariff, km: number): number {
  if (!(km > 0)) return 0;
  const band = (from: number, to: number) => Math.max(0, Math.min(km, to) - from);
  const fare = t.open + band(t.openKm, 12) * t.toKm12 + band(12, 25) * t.toKm25 + band(25, Infinity) * t.after25;
  return Math.round(fare / 1000) * 1000;
}

export type Verdict = { level: "fair" | "high" | "over" | "ripoff"; title: string; advice: string };

/** Traffic, waiting time and route choice add to a metered fare, so "fair" allows 25% headroom. */
export function judge(quote: number, fair: number): Verdict {
  const r = quote / fair;
  if (r <= 1.25) return { level: "fair", title: "Looks fair", advice: "That is close to what the meter would show. Go ahead." };
  if (r <= 1.6) return { level: "high", title: "A bit high", advice: "Ask for the meter, or book the same ride in the Grab or Green SM app to lock the price." };
  if (r <= 2.5) return { level: "over", title: "Overpriced", advice: "This is well above the meter. Say no politely and book in an app instead." };
  return { level: "ripoff", title: "Rip-off", advice: "This is many times the normal fare. Walk away and use an app or an official taxi rank." };
}

/** Tourists often hear "five hundred" for 500,000 đ; read small numbers as thousands. */
export function parseVnd(input: string): { value: number; assumedThousands: boolean } {
  const s = input.trim().toLowerCase().replace(/vnd|[\s₫đd]/g, "");
  const short = s.match(/^(\d+(?:[.,]\d+)?)(k|m)$/); // "150k", "1.5m"
  if (short) {
    const n = parseFloat(short[1].replace(",", "."));
    return { value: n * (short[2] === "k" ? 1_000 : 1_000_000), assumedThousands: false };
  }
  if (!/^\d[\d.,]*$/.test(s)) return { value: NaN, assumedThousands: false };
  const n = parseInt(s.replace(/[.,]/g, ""), 10); // "150.000" and "150,000" are both thousands separators
  if (n > 0 && n < 1000) return { value: n * 1000, assumedThousands: true };
  return { value: n, assumedThousands: false };
}

export const vnd = (n: number) => `${Math.round(n).toLocaleString("en-US")} ₫`;

// Current polymer and small paper notes. Colours are described, not reproduced.
export type Note = { value: number; colour: string; swatch: string; lookalike?: number };
export const NOTES: Note[] = [
  { value: 500_000, colour: "light blue / turquoise", swatch: "#4fb3c9", lookalike: 20_000 },
  { value: 200_000, colour: "orange-brown", swatch: "#c9733f", lookalike: 10_000 },
  { value: 100_000, colour: "green", swatch: "#5b9a57" },
  { value: 50_000, colour: "pink / purple", swatch: "#c2558c" },
  { value: 20_000, colour: "blue", swatch: "#3f72b8", lookalike: 500_000 },
  { value: 10_000, colour: "yellow-brown", swatch: "#b8913a", lookalike: 200_000 },
  { value: 5_000, colour: "blue-grey (paper)", swatch: "#6f7fa3" },
  { value: 2_000, colour: "grey-brown (paper)", swatch: "#8c7a66" },
];

/** Used only until the live rate loads, or if it fails. */
export const FALLBACK_USD_RATE = 26_000;

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "../../fair/fair.css";
import LegacyRedirect from "@/fair/LegacyRedirect";

const title = "Is this price fair? Taxi & money check for Vietnam";
const description =
  "Check a taxi quote against the real meter fare in Ho Chi Minh City, Hanoi and Da Nang, and count Vietnamese banknotes without mixing up 20k and 500k. Free, no sign-up.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_PUBLIC_URL || "https://coduyen.net"),
  title: { default: title, template: "%s | Fair Price Vietnam" },
  description,
  applicationName: "Fair Price Vietnam",
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  openGraph: { type: "website", locale: "en_US", siteName: "Fair Price Vietnam", title, description },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#f6f3ec", width: "device-width", initialScale: 1 };

export default function FairLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LegacyRedirect />
        <header className="mx-auto flex max-w-xl items-center justify-between px-4 pt-5">
          <Link href="/" className="text-[17px] font-semibold tracking-tight">
            Fair Price <span className="text-[color:var(--fp-brand)]">Vietnam</span>
          </Link>
          <nav className="flex gap-1 text-sm" aria-label="Tools">
            <Link href="/" className="rounded-full px-3 py-1.5 hover:bg-white">Taxi</Link>
            <Link href="/money" className="rounded-full px-3 py-1.5 hover:bg-white">Money</Link>
          </nav>
        </header>
        <main id="main-content" className="mx-auto max-w-xl px-4 pb-16 pt-4">{children}</main>
        <footer className="mx-auto max-w-xl px-4 pb-10 text-xs leading-relaxed text-[color:var(--fp-muted)]">
          Estimates from prices that companies publish. Real fares change with traffic, tolls and time of day.
          We are not affiliated with any taxi company. We count visits anonymously and set no cookies.
        </footer>
      </body>
    </html>
  );
}

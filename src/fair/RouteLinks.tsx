import Link from "next/link";
import { meterFare, ROUTES, vnd } from "./data";

/** Airport routes with their metered fare; `skip` hides the route the visitor is already on. */
export default function RouteLinks({ skip }: { skip?: string }) {
  return (
    <section className="fp-card mt-4 p-5">
      <h2 className="text-base font-semibold">Airport taxi fares</h2>
      <ul className="mt-2 divide-y divide-[color:var(--fp-line)]">
        {ROUTES.filter(({ route }) => route.slug !== skip).map(({ city, route }) => (
          <li key={route.slug}>
            <Link href={`/taxi/${route.slug}`} className="flex items-center justify-between gap-3 py-3 text-[15px]">
              <span>{route.from} → {route.to}</span>
              <span className="fp-num shrink-0 font-semibold">{vnd(meterFare(city.tariff, route.km))}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { busyFare, meterFare, ROUTES, vnd } from "@/fair/data";
import RouteLinks from "@/fair/RouteLinks";
import TaxiCheck from "@/fair/TaxiCheck";

type Props = { params: Promise<{ route: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ROUTES.map(({ route }) => ({ route: route.slug }));

async function find({ params }: Props) {
  const { route: slug } = await params;
  const hit = ROUTES.find(({ route }) => route.slug === slug);
  if (!hit) notFound();
  return { ...hit, fare: meterFare(hit.city.tariff, hit.route.km) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { route, fare } = await find(props);
  const title = `${route.from} to ${route.to} taxi fare: about ${vnd(fare)}`;
  const description = `A metered 4-seat taxi from ${route.from} to ${route.to} (about ${route.km} km) should cost roughly ${vnd(fare)} to ${vnd(busyFare(fare))} before tolls and airport fees. Check the price you were quoted.`;
  return { title, description, alternates: { canonical: `/taxi/${route.slug}` }, openGraph: { title, description, type: "website", siteName: "Fair Price Vietnam" } };
}

export default async function Page(props: Props) {
  const { city, route, fare } = await find(props);
  return (
    <>
      <h1 className="mb-1 mt-4 text-[28px] font-semibold leading-tight tracking-tight">{route.from} to {route.to}: taxi fare</h1>
      <p className="mb-5 text-[15px] text-[color:var(--fp-muted)]">
        About {route.km} km. The meter should show roughly {vnd(fare)}, or up to {vnd(busyFare(fare))} in heavy traffic, before tolls and airport fees. Were you quoted more? Enter it below.
      </p>
      <TaxiCheck city={city.id} km={String(route.km)} />
      <RouteLinks skip={route.slug} />
    </>
  );
}

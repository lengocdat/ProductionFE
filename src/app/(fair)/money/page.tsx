import type { Metadata } from "next";
import MoneyCheck from "@/fair/MoneyCheck";

export const metadata: Metadata = {
  title: "Vietnamese money check: count notes, convert dong to dollars",
  description: "Count the Vietnamese banknotes you are paying with, convert dong to US dollars, and avoid mixing up the 20k and 500k notes.",
};

export default function Page() {
  return (
    <>
      <h1 className="mb-1 mt-4 text-[28px] font-semibold leading-tight tracking-tight">Pay the right amount</h1>
      <p className="mb-5 text-[15px] text-[color:var(--fp-muted)]">Convert prices to dollars and count your notes so nobody can swap them.</p>
      <MoneyCheck />
    </>
  );
}

import TaxiCheck from "@/fair/TaxiCheck";

export default function Page() {
  return (
    <>
      <h1 className="mb-1 mt-4 text-[28px] font-semibold leading-tight tracking-tight">Is this taxi price fair?</h1>
      <p className="mb-5 text-[15px] text-[color:var(--fp-muted)]">
        Enter the distance, see what the meter should say, and check the price you were quoted.
      </p>
      <TaxiCheck />
    </>
  );
}

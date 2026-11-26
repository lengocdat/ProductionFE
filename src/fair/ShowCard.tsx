"use client";
import { useState } from "react";

/** A Vietnamese sentence the traveller can hold up to a driver or seller. Tap to show it full screen. */
export default function ShowCard({ title, vi, en }: { title: string; vi: string; en: string }) {
  const [big, setBig] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setBig(true)} className="fp-card block w-full p-5 text-left">
        <p className="text-sm text-[color:var(--fp-muted)]">{title} · tap to enlarge</p>
        <p className="mt-1 text-xl font-semibold" lang="vi">{vi}</p>
        <p className="mt-1 text-sm text-[color:var(--fp-muted)]">{en}</p>
      </button>
      {big && (
        <button
          type="button"
          onClick={() => setBig(false)}
          aria-label="Close"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white p-8 text-center"
        >
          <p className="text-4xl font-bold leading-tight" lang="vi">{vi}</p>
          <p className="mt-6 text-lg text-[color:var(--fp-muted)]">{en}</p>
          <p className="mt-10 text-sm text-[color:var(--fp-muted)]">Tap anywhere to close</p>
        </button>
      )}
    </>
  );
}

"use client";
import { useEffect } from "react";

// Until 2026-11-26 the meditation room lived at "/" and its transfer links were /#dt=…
// Send those to the room's new address, keeping the token in the fragment.
export default function LegacyRedirect() {
  useEffect(() => {
    if (location.pathname === "/" && location.hash.startsWith("#dt=")) location.replace(`/dao-trang${location.hash}`);
  }, []);
  return null;
}

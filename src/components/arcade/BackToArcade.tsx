"use client";

import Link from "next/link";
import type { MachineId } from "@/lib/screens";
import { markZoomOut } from "./screenEvents";

/** Goes home; the arcade then zooms out of this page's cabinet. */
export default function BackToArcade({ from }: { from: MachineId }) {
  return (
    <Link
      href="/"
      onClick={() => markZoomOut(from)}
      className="inline-flex items-center gap-2 rounded-full border-2 border-arcade-mint px-4 py-1.5 font-[family-name:var(--font-heading)] text-xl uppercase tracking-wider text-arcade-mint transition-colors hover:bg-arcade-mint hover:text-arcade-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcade-yellow sm:text-2xl"
    >
      <span aria-hidden="true">←</span> Back to arcade
    </Link>
  );
}

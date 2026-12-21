import type { ReactNode } from "react";
import type { MachineId } from "@/lib/screens";
import BackToArcade from "./BackToArcade";
import { MLH_BADGE_HEIGHT } from "@/components/MlhTrustBadge";

/**
 * A cabinet's page, drawn as that cabinet's screen: a marquee with the title, then the content on
 * the CRT screen. The arcade zooms into the cabinet before opening it, and "Back to arcade" zooms
 * back out.
 */
export default function ScreenPage({ id, title, children }: { id: MachineId; title: string; children: ReactNode }) {
  return (
    // Only the content fades in: the navy background is there from the first frame, so the
    // (white) page background never shows through after the arcade's zoom.
    // The header's MLH badge hangs over the top-left: the page starts below it.
    <div
      className="min-h-dvh bg-arcade-bg px-3 pb-12 sm:px-6"
      style={{ paddingTop: `calc(${MLH_BADGE_HEIGHT} + 1rem)` }}
    >
      <div className="screen-enter mx-auto max-w-6xl">
        <div className="mb-4">
          <BackToArcade from={id} />
        </div>

        {/* Marquee */}
        <div className="rounded-t-2xl border-4 border-b-0 border-arcade-pink bg-arcade-indigo px-4 py-2 sm:px-6">
          <h1 className="font-[family-name:var(--font-heading)] text-4xl uppercase tracking-wider text-arcade-yellow md:text-6xl">
            {title}
          </h1>
        </div>

        {/* Screen */}
        <div className="crt rounded-b-2xl border-4 border-arcade-pink bg-arcade-indigo-deep px-4 py-8 sm:px-8 md:py-12">
          {children}
        </div>
      </div>
    </div>
  );
}

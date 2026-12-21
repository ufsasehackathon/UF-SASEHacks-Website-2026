import Link from "next/link";
import { CITY, DATES, HACK_NAME, VENUE } from "@/lib/constants";
import { getPublicImageUrl } from "@/lib/images";
import MachineRoom from "@/components/arcade/MachineRoom";
import { MLH_BADGE_HEIGHT, MLH_BADGE_RIGHT } from "@/components/MlhTrustBadge";

type Props = {
  /** Applications are open: show Apply (the desktop art's sign, or a button on phones) */
  applyOpen: boolean;
};

// Desktop: the art's space starts 4.5rem down (lg:pt) and spans the full width. The MLH badge
// (in the header) hangs over its top-left; keep the art's title clear of it.
const BADGE = { right: MLH_BADGE_RIGHT, bottom: `calc(${MLH_BADGE_HEIGHT} + 8px - 4.5rem)` };
/**
 * Home hero, one screen tall. Phones: horizontal logo, date/venue, an Apply button while
 * applications are open, then the machine room. Desktop: the machine-room art has the title,
 * dates and an "Apply now" sign drawn in (the sign only while applications are open), so only
 * the art shows.
 */
export default function HeroSection({ applyOpen }: Props) {
  return (
    // Everything is visible without scrolling: the machine room takes whatever height is left.
    <section className="relative flex h-dvh min-h-[560px] w-full flex-col overflow-hidden bg-arcade-bg pb-3 pt-28 lg:pt-[4.5rem]">
      {/* The page's heading for screen readers and search engines: the logo and art are images */}
      <h1 className="sr-only">
        {HACK_NAME}: {DATES}, {VENUE}, {CITY}
      </h1>
      <div className="mx-auto flex w-full max-w-6xl shrink-0 flex-col items-center px-4 text-center lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getPublicImageUrl("/home/logo-horizontal.svg")}
          alt="SASEHacks"
          width={1460}
          height={369}
          className="w-[min(340px,85vw)] max-w-full select-none"
          draggable={false}
        />

        <p className="mt-1 font-[family-name:var(--font-body)] text-sm font-bold uppercase tracking-widest text-arcade-mint">
          {DATES}
          <span aria-hidden="true" className="mx-3 text-arcade-pink">
            ◆
          </span>
          <br className="sm:hidden" />
          {VENUE}, {CITY}
        </p>
      </div>

      {/* Apply while applications are open (on desktop the art's sign is the link instead) */}
      {applyOpen && (
        <div className="mt-3 flex shrink-0 justify-center lg:hidden">
          <Link
            href="/portal"
            className="rounded-lg bg-arcade-pink px-6 py-1.5 font-[family-name:var(--font-heading)] text-xl uppercase tracking-wider text-white shadow-[4px_4px_0_var(--color-arcade-yellow)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-arcade-mint"
          >
            Apply now
          </Link>
        </div>
      )}

      <div className="mt-2 flex min-h-0 flex-1 flex-col lg:mt-0">
        <MachineRoom applyOpen={applyOpen} desktopAvoid={BADGE} />
      </div>
    </section>
  );
}

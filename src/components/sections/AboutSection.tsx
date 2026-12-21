import Image from "next/image";
import { CITY, DATES, VENUE } from "@/lib/constants";
import { getPublicImageUrl } from "@/lib/images";
import ArcadeSection from "./ArcadeSection";

// Web-sized copies (1600 px wide WebP) of about1–3.JPG in the repo root.
const PHOTOS = [
  { src: getPublicImageUrl("/about/about1.webp"), alt: "A lecture hall full of hackers clapping at SASEHacks" },
  { src: getPublicImageUrl("/about/about2.webp"), alt: "A mentor talking with a team of hackers at their laptops" },
  { src: getPublicImageUrl("/about/about3.webp"), alt: "Hackers walking in under the balloon-framed SASEHacks banner" },
];

const FACTS = [
  { label: "When", value: DATES },
  { label: "Where", value: `${VENUE}, ${CITY}` },
  { label: "How long", value: "36 hours" },
];

/** About content, shown in the About cabinet's screen and in the section below. */
export function AboutContent() {
  return (
    <div className="space-y-10">
      <p className="mx-auto max-w-3xl text-center font-[family-name:var(--font-body)] text-lg leading-relaxed text-white md:text-2xl">
        SASEHacks is a 36 hour long hackathon where students make a project that solves a real
        world problem, showcases their technical creativity, and brings their unique perspective
        to life through code.
      </p>

      <dl className="grid gap-4 sm:grid-cols-3">
        {FACTS.map((f) => (
          <div key={f.label} className="rounded-xl border-2 border-arcade-violet bg-arcade-indigo p-4 text-center">
            <dt className="font-[family-name:var(--font-heading)] text-xl uppercase tracking-wider text-arcade-mint">
              {f.label}
            </dt>
            <dd className="mt-1 font-[family-name:var(--font-body)] text-base font-bold text-white md:text-lg">
              {f.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 sm:grid-cols-3">
        {PHOTOS.map((p) => (
          <div key={p.src} className="relative aspect-[4/3] overflow-hidden rounded-xl border-4 border-arcade-pink">
            <Image src={p.src} alt={p.alt} fill unoptimized className="object-cover" sizes="(max-width: 640px) 100vw, 33vw" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AboutSection() {
  return (
    <ArcadeSection id="about" title="About">
      <AboutContent />
    </ArcadeSection>
  );
}

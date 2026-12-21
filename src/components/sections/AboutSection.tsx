import Image from "next/image";
import { CITY, DATES, VENUE } from "@/lib/constants";
import { getPublicImageUrl } from "@/lib/images";
import ArcadeSection from "./ArcadeSection";

// 1600 px wide WebP copies of the event photos.
const HALL = { src: getPublicImageUrl("/about/about1.webp"), alt: "A lecture hall full of hackers clapping at SASEHacks" };
const SIDE_PHOTOS = [
  { src: getPublicImageUrl("/about/about2.webp"), alt: "A mentor talking with a team of hackers at their laptops" },
  { src: getPublicImageUrl("/about/about3.webp"), alt: "Hackers walking in under the balloon-framed SASEHacks banner" },
];

const FACTS = [
  { label: "When", value: DATES },
  { label: "Where", value: VENUE, detail: CITY },
  { label: "How long", value: "36 hours" },
];

// From the FAQ sheet's answers (who can participate, experience, cost).
const WHO_CAN_COME = [
  "Any college student, undergrad or grad",
  "Every major and skill level",
  "No coding experience needed",
  "Free meals, snacks, and swag",
];

const heading = "font-[family-name:var(--font-heading)]";
const body = "font-[family-name:var(--font-body)]";

/**
 * About page content: one big pixel-font statement with the description and the lecture-hall
 * photo beside it, the facts in a ruled strip, then who can come next to the other two photos.
 */
export function AboutContent() {
  return (
    <div className="space-y-14 md:space-y-20">
      {/* Statement + photo */}
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div>
          <h2
            className={`${heading} text-5xl leading-[0.9] text-arcade-yellow [text-shadow:4px_4px_0_var(--color-arcade-pink)] sm:text-6xl xl:text-7xl`}
          >
            Three days to make the thing you keep talking about
          </h2>
          <p className={`${body} mt-6 max-w-[34rem] text-lg leading-relaxed text-white/90 md:text-xl`}>
            SASEHacks is a hackathon where students team up to design, build and present a project
            that solves a real-world problem, from scratch. It&apos;s hosted by the Society of Asian
            Scientists and Engineers at UF and open to builders of every background.
          </p>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-xl border-4 border-arcade-pink shadow-[8px_8px_0_var(--color-arcade-violet)]">
          <Image src={HALL.src} alt={HALL.alt} fill unoptimized priority className="object-cover" sizes="(max-width: 1024px) 100vw, 55vw" />
        </div>
      </div>

      {/* Facts: one strip, divided by pink rules */}
      <dl className="grid border-y-2 border-arcade-pink sm:grid-cols-3">
        {FACTS.map((f, i) => (
          <div
            key={f.label}
            className={`py-5 sm:px-6 sm:py-6 ${i > 0 ? "border-t-2 border-arcade-pink/40 sm:border-l-2 sm:border-t-0" : "sm:pl-0"}`}
          >
            <dt className={`${body} text-base text-arcade-mint`}>{f.label}</dt>
            <dd className={`${heading} mt-1 text-3xl leading-tight text-white md:text-4xl`}>{f.value}</dd>
            {f.detail && <dd className={`${body} mt-1 text-base text-white/70`}>{f.detail}</dd>}
          </div>
        ))}
      </dl>

      {/* Who can come + the other photos */}
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div>
          <h3 className={`${heading} text-4xl text-arcade-mint md:text-5xl`}>Who can come</h3>
          <ul className="mt-6 space-y-4">
            {WHO_CAN_COME.map((line) => (
              <li key={line} className={`${body} flex items-baseline gap-4 text-lg text-white md:text-xl`}>
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 translate-y-[-0.1em] bg-arcade-pink" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {SIDE_PHOTOS.map((p) => (
            <div key={p.src} className="relative aspect-[4/5] overflow-hidden rounded-xl border-4 border-arcade-pink">
              <Image src={p.src} alt={p.alt} fill unoptimized className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
            </div>
          ))}
        </div>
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

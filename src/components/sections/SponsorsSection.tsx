"use client";

import { useState } from "react";
import Image from "next/image";
import { getPublicImageUrl } from "@/lib/images";
import ArcadeSection from "./ArcadeSection";

const SPONSOR_EMAIL = "ufsase.hackathon@gmail.com";

type Sponsor = {
  name: string;
  /** Without a logo the tile shows the name. */
  logo?: string;
  /** Without a link the tile isn't clickable. */
  link?: string;
  /** The logo has a black background: the tile matches it. */
  dark?: boolean;
};

const CURRENT_SPONSORS: Sponsor[] = [
  { name: "Fifth Third Bank", logo: getPublicImageUrl("/fifthThirdLogo.png"), link: "https://www.53.com/" },
  {
    name: "Morgan & Morgan",
    logo: getPublicImageUrl("/morganMorganLogo.png"),
    link: "https://www.forthepeople.com/",
    dark: true,
  },
  { name: "Sperry Tech", logo: getPublicImageUrl("/sperryTechLogo.svg"), link: "https://sperrytech.ai/" },
  {
    name: "Pure Buttons",
    logo: getPublicImageUrl("/Pure-Buttons-Blue-Gradient-Logo-RGB.png"),
    link: "https://mlh.link/MLH-PureButtons-hackathons",
  },
];

const TILE = "flex aspect-[4/3] items-center justify-center rounded-xl border-4 border-transparent p-3";

// Above the screen's scanlines (.crt::after), so the logos stay clean.
function SponsorGrid({ sponsors }: { sponsors: Sponsor[] }) {
  return (
    <ul className="relative z-10 grid grid-cols-2 gap-3 md:grid-cols-4">
      {sponsors.map((s) => {
        const face = s.logo ? (
          <span className="relative h-full w-full">
            <Image src={s.logo} alt={s.name} fill unoptimized className="object-contain" sizes="200px" />
          </span>
        ) : (
          <span className="text-center font-[family-name:var(--font-heading)] text-2xl uppercase leading-tight text-arcade-bg">
            {s.name}
          </span>
        );
        const tile = `${TILE} ${s.dark ? "bg-black" : "bg-white"}`;
        return (
          <li key={s.name}>
            {s.link ? (
              <a
                href={s.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`${tile} transition-colors hover:border-arcade-pink focus-visible:border-arcade-mint focus-visible:outline-none`}
              >
                {face}
              </a>
            ) : (
              <div className={tile}>{face}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Sponsors, shown in the Sponsors cabinet's screen and in the section below. */
export function SponsorsContent() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SPONSOR_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen to copy by hand.
    }
  };

  return (
    <div className="space-y-14">
      <div>
        <h3 className="mb-8 text-center font-[family-name:var(--font-heading)] text-3xl uppercase text-arcade-yellow md:text-4xl">
          This year&apos;s sponsors
        </h3>
        <SponsorGrid sponsors={CURRENT_SPONSORS} />
      </div>

      <div className="mx-auto max-w-3xl rounded-2xl border-4 border-arcade-pink bg-arcade-indigo p-6 text-center md:p-10">
        <h3 className="font-[family-name:var(--font-heading)] text-3xl uppercase text-arcade-yellow md:text-5xl">
          Become a sponsor
        </h3>
        <p className="mx-auto mt-4 max-w-2xl font-[family-name:var(--font-body)] leading-relaxed text-white/90 md:text-lg">
          Help us create an amazing experience for student developers. Your sponsorship enables us
          to provide resources, prizes, mentorship, and unforgettable opportunities for
          participants. We offer various sponsorship tiers to fit your organization&apos;s goals and
          budget.
        </p>
        <div className="mx-auto mt-6 flex max-w-md flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          {/* transparent border: same height as the Copy button's 2px border */}
          <span className="flex-1 break-all rounded-full border-2 border-transparent bg-arcade-bg px-5 py-3 font-[family-name:var(--font-body)] font-bold text-arcade-mint">
            {SPONSOR_EMAIL}
          </span>
          <button
            type="button"
            onClick={copyEmail}
            className="rounded-full border-2 border-arcade-mint px-5 py-3 font-[family-name:var(--font-body)] font-bold text-arcade-mint transition-colors hover:bg-arcade-mint hover:text-arcade-bg"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <a
          href={`mailto:${SPONSOR_EMAIL}?subject=Sponsorship Inquiry for UF SASEHacks`}
          className="mt-6 inline-block rounded-full bg-arcade-pink px-8 py-3 font-[family-name:var(--font-heading)] text-2xl uppercase text-white transition-transform hover:scale-105"
        >
          Email us
        </a>
      </div>
    </div>
  );
}

export default function SponsorsSection() {
  return (
    <ArcadeSection id="sponsors" title="Sponsors">
      <SponsorsContent />
    </ArcadeSection>
  );
}

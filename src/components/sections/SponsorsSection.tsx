"use client";

import { useState } from "react";
import Image from "next/image";
import { getPublicImageUrl } from "@/lib/images";
import ArcadeSection from "./ArcadeSection";

const SPONSOR_EMAIL = "ufsase.hackathon@gmail.com";

const SPONSORS = [
  {
    name: "ECE - Department of Experiental Learning",
    logo: getPublicImageUrl("/eceDepExpLogo.png"), 
    link: "https://www.ece.ufl.edu/academics/undergraduate/experiential-learning/",
  },
  {
    name: "Blue Origin",
    logo: getPublicImageUrl("/BlueOriginLogo.png"), 
    link: "https://blueorigin.com/",
  },
  {
    name: "ExxonMobil",
    logo: getPublicImageUrl("/ExxonMobilLogo.png"), 
    link: "https://exxonmobil.com/",
  },
  {
    name: "P&G",
    logo: getPublicImageUrl("/P&GLogo.jpeg"), 
    link: "https://pg.com/",
  },
  {
    name: "Sandia",
    logo: getPublicImageUrl("/SandiaLogo.jpg"), 
    link: "https://sandia.gov/",
  },
  {
    name: "AkioAI",
    logo: getPublicImageUrl("/akioAILogo.png"), 
    link: "https://akioai.com/",
  },
  {
    name: "DSI",
    logo: getPublicImageUrl("/dsiLogo.png"), 
    link: "https://www.ufdsi.com/",
  },
  {
    name: "First Florida Credit Union",
    logo: getPublicImageUrl("/firstfloridaLogo.png"), 
    link: "https://www.firstflorida.org/",
  },
  {
    name: "Alive Credit Union",
    logo: getPublicImageUrl("/aliveLogo.png"), 
    link: "https://www.alivecu.coop/",
  },
  {
    name: "Florida Community Innovation",
    logo: getPublicImageUrl("/fciLogo.png"), 
    link: "https://floridainnovation.org/",
  },
  {
    name: "Pure Buttons",
    logo: getPublicImageUrl("/Pure-Buttons-Blue-Gradient-Logo-RGB.png"), 
    link: "https://mlh.link/MLH-PureButtons-hackathons",
  },
  {
    name: "Celsius",
    logo: getPublicImageUrl("/CelsiusLogo.png"), 
    link: "https://www.celsius.com/",
  },
  {
    name: "Snag",
    logo: getPublicImageUrl("/snagLogo.png"), 
    link: "https://snagdelivery.app/",
  },
  {
    name: "DalMoros Pasta Lab",
    logo: getPublicImageUrl("/dalmorosLogo.png"), 
    link: "https://dalmoros.us/",
  },
  {
    name: "Dominos",
    logo: getPublicImageUrl("/dominosLogo.png"), 
    link: "https://www.dominos.com/",
  },
  {
    name: "VuPlay",
    logo: getPublicImageUrl("/vuplayLogo.png"), 
    link: "https://vuplaycreative.carrd.co/",
  },
  {
    name: "FDOT",
    logo: getPublicImageUrl("/fdotLogo.png"), 
    link: "https://www.fdot.gov/",
  },
];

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
        <h3 className="mb-2 text-center font-[family-name:var(--font-heading)] text-3xl uppercase text-arcade-mint md:text-4xl">
          Last year&apos;s sponsors
        </h3>
        <p className="mx-auto mb-8 max-w-2xl text-center font-[family-name:var(--font-body)] text-white/80 md:text-lg">
          Thank you to our amazing sponsors from last year who made SASEHacks possible!
        </p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {SPONSORS.map((s) => (
            <li key={s.name}>
              <a
                href={s.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex aspect-[4/3] items-center justify-center rounded-xl border-4 border-transparent bg-white p-3 transition-colors hover:border-arcade-pink focus-visible:border-arcade-mint focus-visible:outline-none"
              >
                <span className="relative h-full w-full">
                  <Image src={s.logo} alt={s.name} fill unoptimized className="object-contain" sizes="200px" />
                </span>
              </a>
            </li>
          ))}
        </ul>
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
          <span className="flex-1 break-all rounded-full bg-arcade-bg px-5 py-3 font-[family-name:var(--font-body)] font-bold text-arcade-mint">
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

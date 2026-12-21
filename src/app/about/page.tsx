import type { Metadata } from "next";
import ScreenPage from "@/components/arcade/ScreenPage";
import { AboutContent } from "@/components/sections/AboutSection";
import { TeamContent } from "@/components/sections/TeamsSection";

export const metadata: Metadata = { title: "About | SASEHacks", description: "About SASEHacks and the team behind it." };

export default function AboutPage() {
  return (
    <ScreenPage id="about" title="About">
      <AboutContent />
      {/* Desktop (lg+) only: below that, the art and the menu have their own Meet the Team (/team) */}
      <section id="team" aria-labelledby="team-heading" className="mt-16 hidden scroll-mt-28 border-t-4 border-dashed border-arcade-violet pt-12 lg:block">
        <h2
          id="team-heading"
          className="mb-10 text-center font-[family-name:var(--font-heading)] text-4xl uppercase tracking-wider text-arcade-yellow [text-shadow:3px_3px_0_var(--color-arcade-pink)] md:text-6xl"
        >
          Meet the Team
        </h2>
        <TeamContent />
      </section>
    </ScreenPage>
  );
}

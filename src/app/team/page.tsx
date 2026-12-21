import type { Metadata } from "next";
import ScreenPage from "@/components/arcade/ScreenPage";
import { TeamContent } from "@/components/sections/TeamsSection";

export const metadata: Metadata = { title: "Meet the Team | SASEHacks", description: "The team behind SASEHacks." };

/** The phone art's Meet the Team cabinet opens this (on desktop the team is on the About page too). */
export default function TeamPage() {
  return (
    <ScreenPage id="team" title="Meet the Team">
      <TeamContent />
    </ScreenPage>
  );
}

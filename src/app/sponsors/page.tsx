import type { Metadata } from "next";
import ScreenPage from "@/components/arcade/ScreenPage";
import { SponsorsContent } from "@/components/sections/SponsorsSection";

export const metadata: Metadata = { title: "Sponsors | SASEHacks", description: "The sponsors who make SASEHacks happen." };

export default function SponsorsPage() {
  return (
    <ScreenPage id="sponsors" title="Sponsors">
      <SponsorsContent />
    </ScreenPage>
  );
}

import type { Metadata } from "next";
import ScreenPage from "@/components/arcade/ScreenPage";
import { TracksContent } from "@/components/sections/TracksSection";

export const metadata: Metadata = { title: "Tracks | SASEHacks", description: "The SASEHacks tracks." };

export default function TracksPage() {
  return (
    <ScreenPage id="tracks" title="Tracks">
      <TracksContent />
    </ScreenPage>
  );
}

import type { Metadata } from "next";
import ScreenPage from "@/components/arcade/ScreenPage";
import { FaqContent } from "@/components/sections/FaqSection";
import { fetchFaq } from "@/lib/faq";

export const metadata: Metadata = { title: "FAQ | SASEHacks", description: "Frequently asked questions about SASEHacks." };

// Re-fetch the FAQ sheet at most every 10 minutes.
export const revalidate = 600;

export default async function FaqPage() {
  return (
    <ScreenPage id="faq" title="FAQ">
      <FaqContent faqItems={await fetchFaq()} />
    </ScreenPage>
  );
}

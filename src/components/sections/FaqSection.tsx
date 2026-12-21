import FaqList from "@/components/FaqList";
import type { FaqItem } from "@/lib/faq";
import ArcadeSection from "./ArcadeSection";

type Props = {
  faqItems: FaqItem[];
};

/** FAQ (from the Google Sheet), shown in the FAQ cabinet's screen and in the section below. */
export function FaqContent({ faqItems }: Props) {
  return (
    <div className="mx-auto max-w-4xl">
      <FaqList items={faqItems} />
    </div>
  );
}

export default function FaqSection({ faqItems }: Props) {
  return (
    <ArcadeSection id="faq" title="FAQ">
      <FaqContent faqItems={faqItems} />
    </ArcadeSection>
  );
}

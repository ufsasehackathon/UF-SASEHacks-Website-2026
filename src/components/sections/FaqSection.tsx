import FaqList from "@/components/FaqList";
import type { FaqItem } from "@/lib/faq";
import ArcadeSection from "./ArcadeSection";

type Props = {
  faqItems: FaqItem[];
};

export const MLH_CODE_OF_CONDUCT_URL = "https://github.com/MLH/mlh-policies/blob/main/code-of-conduct.md";

/**
 * Always the last question, even if the sheet can't be loaded (MLH events link their Code of
 * Conduct). Skipped if the sheet already has a code-of-conduct question.
 */
const CODE_OF_CONDUCT: FaqItem = {
  id: "code-of-conduct",
  question: "Is there a code of conduct?",
  answer: `Yes. Everyone at SASEHacks follows the [MLH Code of Conduct](${MLH_CODE_OF_CONDUCT_URL}).`,
  order: Number.MAX_SAFE_INTEGER,
};

/** FAQ (from the Google Sheet) plus the code of conduct, shown on the FAQ page. */
export function FaqContent({ faqItems }: Props) {
  const hasConduct = faqItems.some((i) => /code of conduct/i.test(i.question));
  const items = hasConduct ? faqItems : [...faqItems, CODE_OF_CONDUCT];
  return (
    <div className="mx-auto max-w-4xl">
      <FaqList items={items} />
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

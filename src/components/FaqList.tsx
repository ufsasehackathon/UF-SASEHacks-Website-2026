"use client";

import React, { useId, useState } from "react";

type Item = { id: string; question: string; answer: string };

// Convert markdown-style links [text](url) to HTML links
function renderAnswer(text: string) {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: (string | React.ReactElement)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    // Add text before the link
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    // Add the link
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noreferrer"
        className="font-bold text-arcade-mint underline decoration-arcade-mint/40 hover:decoration-arcade-mint transition-colors"
      >
        {match[1]}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

export default function FaqList({ items }: { items: Item[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // The list can be on the page twice (FAQ section + FAQ cabinet screen), so ids need a prefix.
  const uid = useId();

  if (!items?.length) {
    return (
      <div className="rounded-2xl border-4 border-arcade-violet bg-arcade-indigo p-8 text-center">
        <p className="font-[family-name:var(--font-body)] text-lg text-white/90">
          No FAQ items yet. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${uid}-answer-${index}`;

        return (
          <div
            key={item.id}
            className={`overflow-hidden rounded-2xl border-4 bg-arcade-indigo transition-colors ${
              isOpen ? "border-arcade-pink" : "border-arcade-violet hover:border-arcade-pink"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex w-full items-center justify-between gap-4 p-5 text-left md:p-6"
            >
              <span className="flex-1 font-[family-name:var(--font-heading)] text-2xl text-arcade-yellow md:text-3xl">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={`font-[family-name:var(--font-heading)] text-3xl text-arcade-mint transition-transform duration-300 ${
                  isOpen ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>

            {/* grid-rows 0fr -> 1fr animates to the answer's real height */}
            <div
              id={panelId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="mx-5 border-t-2 border-arcade-violet pb-5 pt-4 font-[family-name:var(--font-body)] text-base leading-relaxed text-white/90 whitespace-pre-wrap md:mx-6 md:pb-6 md:text-lg">
                  {renderAnswer(item.answer)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

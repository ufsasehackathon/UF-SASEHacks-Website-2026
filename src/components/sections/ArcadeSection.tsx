import type { ReactNode } from "react";

/**
 * Shared frame for the home page sections below the machine room: navy band, a yellow
 * pixel-font marquee heading, then the section's content (the same XContent component a
 * cabinet's screen shows).
 */
export default function ArcadeSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="w-full scroll-mt-24 bg-arcade-bg px-4 py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 text-center font-[family-name:var(--font-heading)] text-5xl uppercase tracking-wider text-arcade-yellow [text-shadow:3px_3px_0_var(--color-arcade-pink)] md:mb-14 md:text-7xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

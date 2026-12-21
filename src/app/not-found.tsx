import Link from "next/link";

/** 404, in the arcade's look, with a way back to the arcade. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-arcade-bg px-4 pb-12 pt-28 text-center">
      <p className="font-[family-name:var(--font-heading)] text-8xl text-arcade-yellow [text-shadow:4px_4px_0_var(--color-arcade-pink)] md:text-9xl">
        404
      </p>
      <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl uppercase tracking-wider text-arcade-mint md:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md font-[family-name:var(--font-body)] text-lg text-white/80">
        This page doesn&apos;t exist, or it moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-arcade-mint px-4 py-1.5 font-[family-name:var(--font-heading)] text-xl uppercase tracking-wider text-arcade-mint transition-colors hover:bg-arcade-mint hover:text-arcade-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-arcade-yellow sm:text-2xl"
      >
        <span aria-hidden="true">←</span> Back to arcade
      </Link>
    </div>
  );
}

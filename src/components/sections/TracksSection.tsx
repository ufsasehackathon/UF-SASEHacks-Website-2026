import ArcadeSection from "./ArcadeSection";

type Track = {
  name: string;
  sponsor?: string;
  prize?: string;
  description?: string;
};

// Fill in as tracks are announced. Empty = "Coming soon".
const TRACKS: Track[] = [];

/** Tracks & prizes, shown in the Tracks cabinet's screen and in the section below. */
export function TracksContent() {
  if (TRACKS.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border-4 border-arcade-mint bg-arcade-indigo p-10 text-center">
        <p className="font-[family-name:var(--font-heading)] text-4xl uppercase text-arcade-mint md:text-5xl">
          Coming soon
        </p>
        <p className="mt-3 font-[family-name:var(--font-body)] text-white/80 md:text-lg">
          Tracks and prizes will be announced closer to the event both here and @ufsasehacks on Instagram. Follow us to stay updated!
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {TRACKS.map((t) => (
        <li key={t.name} className="flex flex-col rounded-2xl border-4 border-arcade-violet bg-arcade-indigo p-6">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-tight text-arcade-mint">{t.name}</h3>
          {t.sponsor && (
            <p className="mt-1 font-[family-name:var(--font-body)] text-sm font-bold text-arcade-yellow">
              Sponsored by {t.sponsor}
            </p>
          )}
          {t.description && (
            <p className="mt-3 flex-1 font-[family-name:var(--font-body)] leading-relaxed text-white/90">{t.description}</p>
          )}
          {t.prize && (
            <p className="mt-4 w-fit rounded-full bg-arcade-pink px-4 py-1 font-[family-name:var(--font-body)] text-sm font-bold text-white">
              Prize: {t.prize}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function TracksSection() {
  return (
    <ArcadeSection id="tracks" title="Tracks & Prizes">
      <TracksContent />
    </ArcadeSection>
  );
}

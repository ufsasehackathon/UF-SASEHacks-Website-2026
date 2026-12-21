// Smaller than MLH's embed code (clamp(60px, 10vw, 100px)), so it covers less of the page
const WIDTH = "clamp(48px, 7vw, 76px)";
/** The badge's height (its SVG is about 1:1.76) */
export const MLH_BADGE_HEIGHT = `calc(${WIDTH} * 1.76)`;
/** Space the header's logo link leaves for the badge in front of it */
export const MLH_LOGO_OFFSET = `calc(${WIDTH} + 8px)`;
/**
 * The badge's right edge from the viewport's left, md and up. The header pill starts 16px in
 * (header px-4) plus 2.5% of the rest (95% wide), or is centered at 1400px on lg; the badge sits
 * at the pill's 32px padding. Takes the larger of the two pill positions, so it never under-shoots.
 */
export const MLH_BADGE_RIGHT = `calc(16px + max((100vw - 32px) * 0.025, (100vw - 1432px) / 2) + 32px + ${WIDTH})`;

/**
 * MLH's official 2027 season trust badge (their link and image). Rendered by the header on the
 * home page and the cabinets' pages (ScreenPage starts below it), hanging from the top of the page at the nav pill's left end, so it stays with the
 * (fixed) header. (MLH's embed puts it fixed at the top right; we moved it.)
 */
export default function MlhTrustBadge() {
  return (
    <a
      id="mlh-trust-badge"
      href="https://www.mlh.com/na?utm_source=na-hackathon&utm_medium=TrustBadge&utm_campaign=2027-season&utm_content=white"
      target="_blank"
      rel="noopener"
      // The pill sits 16px down with a 2px border: -18px puts the badge's top at the page's top.
      className="absolute -top-[18px] left-5 z-10 block sm:left-8"
      style={{ width: WIDTH }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://logged-assets.s3.amazonaws.com/trust-badge/2027/mlh-trust-badge-2027-white.svg"
        alt="Major League Hacking 2027 Hackathon Season"
        className="w-full"
      />
    </a>
  );
}

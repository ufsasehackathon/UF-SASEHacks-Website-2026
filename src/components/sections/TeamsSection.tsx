import Image from "next/image";
import { getPublicImageUrl } from "@/lib/images";
import ArcadeSection from "./ArcadeSection";

type TeamMember = {
  name: string;
  position?: string;
  photo?: string;
  linkedin?: string;
};

type Team = {
  id: string;
  label: string;
  members: TeamMember[];
};

// No photo = initials. Photos live in public/images/teams/<folder>/.
const TEAMS: Team[] = [
  {
    id: "director",
    label: "Director",
    members: [{ name: "Yuwei Huang", linkedin: "https://www.linkedin.com/in/yuwei-huang-/", photo: getPublicImageUrl("teams/2027/yuwei-huang.webp") }],
  },
  {
    id: "marketing",
    label: "Marketing",
    members: [
      { name: "Kian Li", linkedin: "https://www.linkedin.com/in/kian-li-173b65371/", position: "Art Director", photo: getPublicImageUrl("teams/2027/kian-li.webp") },
      { name: "Sophia Wu", position: "Art Director" },
      { name: "Audrey Li", linkedin: "https://www.linkedin.com/in/li-audrey/", photo: getPublicImageUrl("teams/2027/audrey-li.webp") },
      { name: "Alexander Cao", linkedin: "https://www.linkedin.com/in/cao-alexander/", photo: getPublicImageUrl("teams/2027/alexander-cao.webp") },
      { name: "Sydney Lee", linkedin: "https://www.linkedin.com/in/sydneyelee/", photo: getPublicImageUrl("teams/2027/sydney-lee.webp") },
      { name: "Winnie Lin", linkedin: "https://www.linkedin.com/in/winniellin/", photo: getPublicImageUrl("teams/award-judging/winnie-lin.jpg") },
    ],
  },
  {
    id: "logistics",
    label: "Logistics",
    members: [
      { name: "Alex Ngov", linkedin: "https://www.linkedin.com/in/alexander-ngov/", photo: getPublicImageUrl("teams/operation/alexander-ngov.jpg") },
      { name: "Karen Liang", linkedin: "https://www.linkedin.com/in/karen-z-liang/", photo: getPublicImageUrl("teams/award-judging/karen-liang.png") },
      { name: "Sarah Zhang", linkedin: "https://www.linkedin.com/in/sarah-zhang14/", photo: getPublicImageUrl("teams/2027/sarah-zhang.webp") },
      { name: "Stella Huang", linkedin: "https://www.linkedin.com/in/huang-stella/", photo: getPublicImageUrl("teams/2027/stella-huang.webp") },
      { name: "Taran Raj", linkedin: "https://www.linkedin.com/in/taranraj/", photo: getPublicImageUrl("teams/workshop/taran-raj.jpg") },
      { name: "Ojas Mishra", linkedin: "https://www.linkedin.com/in/ojasvamishra/" },
    ],
  },
  {
    id: "external",
    label: "External",
    members: [
      { name: "Helen Zou", linkedin: "https://www.linkedin.com/in/helen-zou/", photo: getPublicImageUrl("teams/2027/helen-zou.webp") },
      { name: "Gabriel Goluch", linkedin: "https://www.linkedin.com/in/gabrielgoluch/", photo: getPublicImageUrl("teams/2027/gabriel-goluch.webp") },
      { name: "Mia Fu", linkedin: "https://www.linkedin.com/in/miafu07/", photo: getPublicImageUrl("teams/2027/mia-fu.webp") },
      { name: "Qianyu Huang", linkedin: "https://www.linkedin.com/in/qianyuhuang/", photo: getPublicImageUrl("teams/2027/qianyu-huang.webp") },
    ],
  },
  {
    id: "website",
    label: "Website",
    members: [{ name: "Micah Tam", linkedin: "https://www.linkedin.com/in/micahtam", photo: getPublicImageUrl("teams/2027/micah-tam.webp") }],
  },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

/** Organizing team, shown in the Meet the Team cabinet's screen and in the section below. */
export function TeamContent() {
  return (
    <div className="space-y-10">
      {TEAMS.map((team) => (
        <div key={team.id}>
          <h3 className="mb-4 text-center font-[family-name:var(--font-heading)] text-3xl uppercase text-arcade-mint md:text-4xl">
            {team.label}
          </h3>
          {/* z-10: above the screen's scanlines (.crt::after), so the photos stay clean */}
          {/* flex-wrap + justify-center: short rows (Director, Website) sit in the middle */}
          <ul className="relative z-10 flex flex-wrap justify-center gap-4">
            {team.members.map((m) => {
              const card = (
                <>
                  <span className="relative mx-auto block aspect-square w-24 overflow-hidden rounded-full border-4 border-arcade-pink bg-arcade-indigo md:w-28">
                    {m.photo ? (
                      <Image src={m.photo} alt="" fill unoptimized className="object-cover" sizes="112px" />
                    ) : (
                      <span className="flex h-full items-center justify-center font-[family-name:var(--font-heading)] text-3xl text-arcade-yellow">
                        {initials(m.name)}
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block font-[family-name:var(--font-body)] font-bold text-white">{m.name}</span>
                  {m.position && (
                    <span className="block font-[family-name:var(--font-body)] text-sm text-white/70">{m.position}</span>
                  )}
                </>
              );
              return (
                <li key={m.name} className="w-[calc(50%-0.5rem)] text-center sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-5rem)/6)]">
                  {m.linkedin ? (
                    <a
                      href={m.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${m.name} on LinkedIn`}
                      className="block rounded-xl p-2 transition-colors hover:bg-arcade-indigo focus-visible:outline-2 focus-visible:outline-arcade-mint"
                    >
                      {card}
                    </a>
                  ) : (
                    <div className="p-2">{card}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function TeamsSection() {
  return (
    <ArcadeSection id="team" title="Meet the Team">
      <TeamContent />
    </ArcadeSection>
  );
}

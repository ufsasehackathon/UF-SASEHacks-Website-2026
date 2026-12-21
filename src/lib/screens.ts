/**
 * The arcade cabinets and the pages they open. Safe for middleware and client components
 * (no images, no server code).
 */
export const MACHINE_IDS = ["about", "tracks", "schedule", "sponsors", "team", "faq"] as const;
export type MachineId = (typeof MACHINE_IDS)[number];

export type Machine = {
  id: MachineId;
  /** Marquee text */
  label: string;
};

export const MACHINES: Machine[] = [
  { id: "about", label: "About" },
  { id: "tracks", label: "Tracks" },
  { id: "schedule", label: "Schedule" },
  { id: "sponsors", label: "Sponsors" },
  { id: "team", label: "Meet the Team" },
  { id: "faq", label: "FAQ" },
];

export function isMachineId(value: string | null | undefined): value is MachineId {
  return (MACHINE_IDS as readonly string[]).includes(value ?? "");
}

/**
 * The page a cabinet opens. Meet the Team has its own page (the phone art's cabinet and the phone
 * menu); on desktop, where the art has no Team cabinet, it's also shown on the About page.
 */
export function screenHref(id: MachineId): string {
  return `/${id}`;
}

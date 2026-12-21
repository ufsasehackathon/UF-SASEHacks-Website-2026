import type { MachineId } from "@/lib/screens";

/** Fired on window to ask the home page's MachineRoom to zoom into a cabinet, then open its page. */
export const ZOOM_EVENT = "arcade:zoom";

/** Zooms into a cabinet and opens its page (only does something on the home page, where MachineRoom listens). */
export function requestZoom(id: MachineId) {
  window.dispatchEvent(new CustomEvent<MachineId>(ZOOM_EVENT, { detail: id }));
}

/** sessionStorage key: set by "Back to arcade" to the cabinet to zoom out of on the home page. */
export const ZOOM_OUT_KEY = "arcade:zoom-out";

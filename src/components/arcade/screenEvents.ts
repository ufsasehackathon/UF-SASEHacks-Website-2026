import type { MachineId } from "@/lib/screens";

/** Fired on window to ask the home page's MachineRoom to zoom into a cabinet, then open its page. */
export const ZOOM_EVENT = "arcade:zoom";

/** Zooms into a cabinet and opens its page (only does something on the home page, where MachineRoom listens). */
export function requestZoom(id: MachineId) {
  window.dispatchEvent(new CustomEvent<MachineId>(ZOOM_EVENT, { detail: id }));
}

/** sessionStorage key: the cabinet to zoom out of on the home page (set by markZoomOut). */
export const ZOOM_OUT_KEY = "arcade:zoom-out";

/**
 * Call when leaving a cabinet's page for home ("Back to arcade", the header logo): the arcade then
 * starts zoomed into that cabinet's screen and zooms out.
 */
export function markZoomOut(from: MachineId) {
  try {
    sessionStorage.setItem(ZOOM_OUT_KEY, from);
  } catch {
    // storage blocked: home just shows without the zoom-out
  }
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { MACHINES, MACHINE_IDS, isMachineId, screenHref, type MachineId } from "@/lib/screens";
import { preload } from "react-dom";
import { ZOOM_EVENT, ZOOM_OUT_KEY } from "./screenEvents";
import {
  DESKTOP_SCENE,
  MOBILE_SCENE,
  cutoutBox,
  outlineBox,
  sceneLayout,
  type Hotspot,
  type Scene,
  type TopLeftObstacle,
} from "./machines";

type Props = {
  /** Applications are open: the desktop art's "Apply now" sign is shown and links to /portal */
  applyOpen: boolean;
  /** The MLH badge over the desktop art's top-left: the art's title is kept clear of it */
  desktopAvoid?: TopLeftObstacle;
};

type CabinetClick = (e: MouseEvent<HTMLAnchorElement>, id: MachineId) => void;

/** How long the zoom into a cabinet's screen takes, and when the fade to the page starts. */
const ZOOM_MS = 700;
const FADE_MS = 250;

/** Positions a box over part of the scene and shapes it with a mask image (the flicker overlays). */
function maskedBox(scene: Scene, box: [number, number, number, number], mask: string): CSSProperties {
  const url = `url(${mask})`;
  return {
    ...cutoutBox(scene, box),
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

/** The rolling band's height, as a share of the rows it rolls over. */
const BAND = 0.35;

/**
 * The rolling band's box: it starts at the top of the screen's rows (as a percentage of its
 * cabinet's cutout box), grown by a tenth of the screen's height on each side (the hand-measured
 * `screen` can be a little smaller than the drawn one), and is BAND of those rows tall. It moves
 * with a transform (`--roll-end`: how far, in band heights, to clear the bottom), so rolling
 * never repaints.
 */
function bandBox(cutout: [number, number, number, number], screen: [number, number, number, number]) {
  const h = cutout[3] - cutout[1];
  const pad = (screen[3] - screen[1]) * 0.1;
  const top = Math.max(0, screen[1] - pad - cutout[1]);
  const bottom = Math.min(h, screen[3] + pad - cutout[1]);
  return {
    top: `${((top / h) * 100).toFixed(3)}%`,
    height: `${((((bottom - top) * BAND) / h) * 100).toFixed(3)}%`,
    "--roll-end": `${(100 / BAND).toFixed(1)}%`,
  } as CSSProperties;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The CSS transform that makes a cabinet's screen fill the window: scaled up around the screen's
 * center until it covers the window, and moved so that center is the window's center.
 * Null when the cabinet isn't in that scene (or the scene is hidden).
 */
function zoomTransform(sceneEl: HTMLElement | null, scene: Scene, id: MachineId) {
  if (!sceneEl || sceneEl.offsetParent === null) return null;
  // The desktop art has no Meet the Team cabinet: it's part of About.
  const cabinet = scene.cabinets.find((c) => c.id === id) ?? (id === "team" ? scene.cabinets.find((c) => c.id === "about") : undefined);
  if (!cabinet) return null;

  const box = sceneEl.getBoundingClientRect();
  const k = box.width / scene.width;
  const [x1, y1, x2, y2] = cabinet.screen;
  const cx = ((x1 + x2) / 2) * k; // screen center, in the element's own pixels
  const cy = ((y1 + y2) / 2) * k;
  const scale = Math.max(window.innerWidth / ((x2 - x1) * k), window.innerHeight / ((y2 - y1) * k));
  const dx = window.innerWidth / 2 - (box.left + cx);
  const dy = window.innerHeight / 2 - (box.top + cy);
  return { origin: `${cx}px ${cy}px`, transform: `translate(${dx}px, ${dy}px) scale(${scale})` };
}

/**
 * The machine room: clickable cabinets (six in the phone art, five in the desktop art). Clicking
 * one (or a header nav link, through requestZoom) zooms into that cabinet's screen until it fills
 * the window, fades to the page background, then opens the cabinet's page (/about, /tracks, ...;
 * the phone art's Meet the Team is /team). Coming back with "Back to arcade" plays it in reverse.
 * Cabinets are plain links to their pages, so new tabs and no-JS visitors work.
 */
export default function MachineRoom({ applyOpen, desktopAvoid }: Props) {
  const router = useRouter();
  const mobileRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const [zooming, setZooming] = useState(false);
  /** The flicker overlays are hidden while zooming: scaled up, they're costly to draw every frame. */
  const [flickerOff, setFlickerOff] = useState(false);
  const busyRef = useRef(false);
  const [fade, setFade] = useState({ opacity: 0, ms: 0, delay: 0 });

  /** Applies a transform to whichever scene is showing; returns false if it couldn't. */
  const setZoom = useCallback((id: MachineId | null, ms: number) => {
    let applied = false;
    for (const [el, scene] of [
      [mobileRef.current, MOBILE_SCENE],
      [desktopRef.current, DESKTOP_SCENE],
    ] as const) {
      if (!el) continue;
      const z = id ? zoomTransform(el, scene, id) : null;
      el.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.55, 0, 0.75, 0.2)` : "none";
      if (z) {
        el.style.transformOrigin = z.origin;
        el.style.transform = z.transform;
        applied = true;
      } else {
        el.style.transform = "";
      }
    }
    return applied;
  }, []);

  const zoomInto = useCallback(
    (id: MachineId) => {
      const href = screenHref(id);
      if (busyRef.current) return;
      if (reducedMotion()) {
        router.push(href);
        return;
      }
      busyRef.current = true;
      setZooming(true);
      setFlickerOff(true);
      window.scrollTo({ top: 0 });
      if (!setZoom(id, ZOOM_MS)) {
        router.push(href);
        return;
      }
      // Fade to the page background as the zoom ends, then open the page.
      setFade({ opacity: 1, ms: FADE_MS, delay: ZOOM_MS - FADE_MS });
      window.setTimeout(() => router.push(href), ZOOM_MS);
    },
    [router, setZoom],
  );

  // Pages are a click away: fetch them ahead of time.
  useEffect(() => {
    for (const id of MACHINE_IDS) router.prefetch(screenHref(id).split("#")[0]);
  }, [router]);

  // "Back to arcade": start zoomed into that cabinet's screen and zoom out.
  useLayoutEffect(() => {
    let from: string | null = null;
    try {
      from = sessionStorage.getItem(ZOOM_OUT_KEY);
      sessionStorage.removeItem(ZOOM_OUT_KEY);
    } catch {
      return;
    }
    if (!isMachineId(from) || reducedMotion()) return;
    window.scrollTo({ top: 0 });
    if (!setZoom(from, 0)) return;
    setFade({ opacity: 1, ms: 0, delay: 0 });
    setFlickerOff(true);
    // Next frames: let the zoomed-in state paint, then animate back. Not cancelled on cleanup:
    // React's dev mode runs this effect twice, and the second run no longer finds the key.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        for (const el of [mobileRef.current, desktopRef.current]) {
          if (!el) continue;
          el.style.transition = `transform ${ZOOM_MS}ms cubic-bezier(0.25, 0.8, 0.45, 1)`;
          el.style.transform = "";
        }
        setFade({ opacity: 0, ms: FADE_MS, delay: 0 });
        window.setTimeout(() => setFlickerOff(false), ZOOM_MS);
      }),
    );
  }, [setZoom]);

  // The header's nav links ask for a cabinet with requestZoom().
  useEffect(() => {
    const onRequest = (e: Event) => zoomInto((e as CustomEvent<MachineId>).detail);
    window.addEventListener(ZOOM_EVENT, onRequest);
    return () => window.removeEventListener(ZOOM_EVENT, onRequest);
  }, [zoomInto]);

  const onCabinetClick: CabinetClick = (e, id) => {
    // Let modified clicks (new tab etc.) follow the plain link.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    zoomInto(id);
  };

  return (
    <div className={`flex w-full flex-1 flex-col ${zooming ? "pointer-events-none" : ""} ${flickerOff ? "flicker-off" : ""}`}>
      {/* The art is the first thing on screen: fetch it early, at high priority. Each scene's
          preload only matches its own widths (the same lg split as the classes below), so the
          hidden scene's art still never loads; its <img> stays lazy for that reason. */}
      {preloadScene(MOBILE_SCENE.image, "(max-width: 1023.98px)")}
      {preloadScene(DESKTOP_SCENE.image, "(min-width: 1024px)")}
      <SceneArt ref={mobileRef} scene={MOBILE_SCENE} onCabinetClick={onCabinetClick} className="lg:hidden" />
      <SceneArt
        ref={desktopRef}
        scene={DESKTOP_SCENE}
        onCabinetClick={onCabinetClick}
        showApplySign={applyOpen}
        avoid={desktopAvoid}
        className="hidden lg:block"
      />
      {/* Covers the window (header included) at the end of a zoom, so the page fades in from it */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] bg-arcade-bg"
        style={{ opacity: fade.opacity, transition: `opacity ${fade.ms}ms ease ${fade.delay}ms` }}
      />
    </div>
  );
}

/**
 * One scene's art, drawn as large as fits in the space it's given, with a link per cabinet
 * (the cabinet's bounding box clipped to its outline) and its cutout, the artist's layer for that
 * cabinet, drawn on top in depth order so overlaps stay right; it lights up on hover/focus.
 */
/** Adds a <link rel="preload"> for a scene's art that only applies at `media`. Renders nothing. */
function preloadScene(href: string, media: string) {
  preload(href, { as: "image", fetchPriority: "high", media });
  return null;
}

const SceneArt = forwardRef<
  HTMLDivElement,
  {
    scene: Scene;
    onCabinetClick: CabinetClick;
    showApplySign?: boolean;
    avoid?: TopLeftObstacle;
    className: string;
  }
>(function SceneArt({ scene, onCabinetClick, showApplySign = false, avoid, className }, ref) {
  const cutout = (h: Hotspot) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={h.src}
      alt=""
      aria-hidden="true"
      draggable={false}
      loading="lazy"
      className="cabinet-layer pointer-events-none absolute select-none"
      style={cutoutBox(scene, h.cutout)}
    />
  );
  const sign = showApplySign ? scene.applySign : undefined;
  const signHit = sign ? outlineBox(scene, sign.outline) : null;

  return (
    <div className={`relative min-h-[200px] flex-1 [container-type:size] ${className}`}>
      {/* The zoom transforms this box (ref) */}
      <div
        ref={ref}
        className="absolute inset-x-0 mx-auto"
        style={{ ...sceneLayout(scene, avoid), aspectRatio: `${scene.width} / ${scene.height}` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={scene.image}
          alt={scene.alt}
          width={scene.width}
          height={scene.height}
          loading="lazy"
          className="absolute inset-0 h-full w-full select-none"
          draggable={false}
        />

        {/* The title's neon flickers now and then (globals.css .title-flicker) */}
        {scene.titleGlow && (
          <div
            aria-hidden="true"
            className="title-flicker pointer-events-none absolute"
            style={maskedBox(scene, scene.titleGlow.box, scene.titleGlow.mask)}
          />
        )}

        {/* In reading order (About, Tracks, ...) so Tab goes left to right; z-index is the depth
            (scene.cabinets is back to front), so a cabinet in front still covers, and wins clicks
            over, the one behind it. */}
        {MACHINES.flatMap((m) => {
          const depth = scene.cabinets.findIndex((x) => x.id === m.id);
          if (depth === -1) return [];
          const c = scene.cabinets[depth];
          const hit = outlineBox(scene, c.outline);
          return [
            <div key={c.id} className="pointer-events-none absolute inset-0" style={{ zIndex: depth + 1 }}>
              <a
                href={screenHref(c.id)}
                aria-label={`Open ${m.label}`}
                onClick={(e) => onCabinetClick(e, c.id)}
                className="cabinet-link pointer-events-auto absolute cursor-pointer outline-none"
                style={{ ...hit.box, clipPath: hit.clipPath }}
              />
              {/* Next sibling of the link: lights up on its hover/focus (globals.css) */}
              {cutout(c)}
              {/* The screen flickers, each cabinet on its own rhythm (globals.css .screen-flicker).
                  The mask is on the cutout's box; the rolling band crosses the screen's rows. */}
              <div
                aria-hidden="true"
                className="screen-flicker pointer-events-none absolute"
                style={{
                  ...maskedBox(scene, c.cutout, c.screenMask),
                  animationDuration: `${5 + depth * 1.3}s`,
                  animationDelay: `${-depth * 1.7}s`,
                }}
              >
                <div
                  className="screen-roll absolute inset-x-0"
                  style={{
                    ...bandBox(c.cutout, c.screen),
                    animationDuration: `${7 + depth * 0.9}s`,
                    animationDelay: `${-depth * 2.3}s`,
                  }}
                />
              </div>
            </div>,
          ];
        })}

        {sign && signHit && (
          <div className="pointer-events-none absolute inset-0" style={{ zIndex: scene.cabinets.length + 1 }}>
            <Link
              href="/portal"
              aria-label="Apply now"
              className="cabinet-link pointer-events-auto absolute cursor-pointer outline-none"
              style={{ ...signHit.box, clipPath: signHit.clipPath }}
            />
            {cutout(sign)}
          </div>
        )}
      </div>
    </div>
  );
});

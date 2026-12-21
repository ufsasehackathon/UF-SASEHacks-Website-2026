"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { MouseEvent } from "react"
import { markZoomOut, requestZoom } from "./arcade/screenEvents"
import { isMachineId, screenHref, type MachineId } from "@/lib/screens"
import { useState, useEffect, useRef } from "react"
import SignOutButton from "./auth/SignOutButton"
import { User } from "@supabase/supabase-js"
import { LOGIN_ENABLED } from "@/lib/constants"
import MlhTrustBadge, { MLH_LOGO_OFFSET } from "./MlhTrustBadge"
import { getPublicImageUrl } from "@/lib/images"
import { Close, Instagram, Menu } from "pixelarticons/react"

// Pixel-art icons (24px grid): only crisp at multiples of 24 px.
const ICON_SIZE = 24

interface HeaderClientProps {
  user: User | null
  /** null when signed out */
  dashboardHref: string | null
}

export default function HeaderClient({ user, dashboardHref }: HeaderClientProps) {
  const pathname = usePathname()
  const onHome = pathname === "/"
  // On a cabinet's page (/about, /tracks, ...): the logo goes home like "Back to arcade", zooming out of it.
  const cabinetPage = pathname.slice(1)
  const onLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (isMachineId(cabinetPage)) markZoomOut(cabinetPage)
  }
  // The home page and the cabinets' pages have the MLH trust badge at the pill's left end: the logo
  // link starts after it.
  const besideMlhBadge = onHome || isMachineId(cabinetPage)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // The header stays mounted across pages, so close the phone menu on navigation (Back included)
  // and on any press outside the header (e.g. tapping a cabinet behind the menu).
  const headerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMobileMenuOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [mobileMenuOpen])

  // Each opens that cabinet's page; on the home page the arcade zooms into the cabinet first.
  // `mobileOnly`: Team is in the phone menu only (on desktop the team is part of About).
  const navLinks: { name: string; screen: MachineId; mobileOnly?: boolean }[] = [
    { name: "About", screen: "about" },
    { name: "Tracks", screen: "tracks" },
    { name: "Schedule", screen: "schedule" },
    { name: "Sponsors", screen: "sponsors" },
    { name: "Team", screen: "team", mobileOnly: true },
    { name: "FAQ", screen: "faq" },
  ]

  const onNavClick = (e: MouseEvent<HTMLAnchorElement>, screen: MachineId, fromMenu: boolean) => {
    if (fromMenu) setMobileMenuOpen(false)
    // Modified clicks (new tab etc.) and other pages just follow the link.
    if (!onHome || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    requestZoom(screen)
  }

  const socialLinks = [
    {
      name: "Instagram",
      href: "https://www.instagram.com/ufsasehacks/",
      icon: <Instagram width={ICON_SIZE} height={ICON_SIZE} aria-hidden />
    },
  ]

  // Fixed, so the nav stays on screen while scrolling. Clicks pass through around the pill.
  return (
    <header ref={headerRef} className="pointer-events-none fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <div className="pointer-events-auto relative mx-auto max-w-[95%] lg:max-w-[1400px] bg-arcade-indigo-deep/90 backdrop-blur rounded-full px-5 sm:px-8 py-1.5 flex items-center justify-between gap-3 shadow-md border-2 border-arcade-pink">

        {/* Stays while the phone menu is open: the menu is drawn over the part that hangs below the pill */}
        {besideMlhBadge && <MlhTrustBadge />}

        <Link
          href="/"
          onClick={onLogoClick}
          className="flex shrink-0 hover:opacity-80 transition-opacity"
          style={besideMlhBadge ? { marginLeft: MLH_LOGO_OFFSET } : undefined}
        >
          {/* Taller than the pill's row; the negative margins keep the pill's height, so it spills over.
              Smaller at lg (1024-1279px), where the centered nav starts close to it. The wolf head and arrow
              make the SVG taller than its letters, which sit 6.2% above its middle: shifted down so the
              letters are centered in the pill. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getPublicImageUrl("/home/logo-horizontal.svg")}
            alt="SASEHacks"
            width={1460}
            height={369}
            className="h-6 w-auto translate-y-[6.2%] sm:h-11 sm:-my-2 md:h-12 md:-my-2.5 lg:h-[30px] lg:my-0 xl:h-14 xl:-my-3.5"
          />
        </Link>

        <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-6 xl:gap-8 font-[family-name:var(--font-heading)] text-xl leading-none">
          {navLinks.filter((link) => !link.mobileOnly).map((link) => (
            <Link key={link.name} href={screenHref(link.screen)} onClick={(e) => onNavClick(e, link.screen, false)} className="text-white hover:text-arcade-mint transition-colors uppercase tracking-wider">
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* The divider separates the socials from Login/Dashboard, which only exist with login on */}
          <div className={`hidden xl:flex items-center gap-4 ${LOGIN_ENABLED ? "mr-2 border-r border-white/20 pr-4" : ""}`}>
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-arcade-mint hover:scale-110 transition-all"
                title={social.name}
              >
                {social.icon}
              </a>
            ))}
          </div>

          {dashboardHref && (
            <Link href={dashboardHref} className="hidden sm:inline-flex px-5 py-1.5 rounded-full font-[family-name:var(--font-heading)] text-lg leading-4 border border-arcade-mint text-arcade-mint hover:bg-arcade-mint hover:text-arcade-bg transition-all uppercase">
              Dashboard
            </Link>
          )}

          {mounted && (
            <>
              {user ? (
                <div>
                  <SignOutButton />
                </div>
              ) : LOGIN_ENABLED && (
                <Link href="/login" className="px-3 sm:px-5 py-1.5 rounded-full font-[family-name:var(--font-heading)] text-lg leading-4 border border-arcade-mint text-arcade-mint hover:bg-arcade-mint hover:text-arcade-bg transition-all uppercase">
                  Login
                </Link>
              )}
            </>
          )}

          <button className="lg:hidden text-white p-1" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <Close width={ICON_SIZE} height={ICON_SIZE} aria-hidden /> : <Menu width={ICON_SIZE} height={ICON_SIZE} aria-hidden />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto relative z-20 lg:hidden mt-3 mx-auto max-w-screen-xl bg-arcade-indigo-deep rounded-3xl px-8 py-6 shadow-xl border-2 border-arcade-pink">
          <nav className="flex flex-col gap-4 font-[family-name:var(--font-heading)] text-2xl uppercase tracking-wider">
            {navLinks.map((link) => (
              <Link key={link.name} href={screenHref(link.screen)} className="text-white border-b border-white/10 pb-2" onClick={(e) => onNavClick(e, link.screen, true)}>
                {link.name}
              </Link>
            ))}
            {dashboardHref && (
              <Link href={dashboardHref} className="text-white border-b border-white/10 pb-2" onClick={() => setMobileMenuOpen(false)}>
                DASHBOARD
              </Link>
            )}
            {mounted && !user && LOGIN_ENABLED && (
              <Link href="/login" className="text-white border-b border-white/10 pb-2" onClick={() => setMobileMenuOpen(false)}>
                LOGIN
              </Link>
            )}
            <div className="flex items-center gap-6 pt-2">
              {socialLinks.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noreferrer" aria-label={social.name} className="text-white">
                  {social.icon}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { MouseEvent } from "react"
import { requestZoom } from "./arcade/screenEvents"
import { screenHref, type MachineId } from "@/lib/screens"
import { useState, useEffect } from "react"
import SignOutButton from "./auth/SignOutButton"
import { User } from "@supabase/supabase-js"
import { LOGIN_ENABLED } from "@/lib/constants"
import MlhTrustBadge, { MLH_LOGO_OFFSET } from "./MlhTrustBadge"
import { getPublicImageUrl } from "@/lib/images"

const MenuIcon = ({ size = 24 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" />
  </svg>
)

const XIcon = ({ size = 24 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
)

const InstagramIcon = ({ size = 18 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

interface HeaderClientProps {
  user: User | null
  /** null when signed out */
  dashboardHref: string | null
}

export default function HeaderClient({ user, dashboardHref }: HeaderClientProps) {
  // The home page has the MLH trust badge at the pill's left end: the logo link starts after it.
  const onHome = usePathname() === "/"
  const besideMlhBadge = onHome
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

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
      icon: <InstagramIcon />
    },
  ]

  // Fixed, so the nav stays on screen while scrolling. Clicks pass through around the pill.
  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <div className="pointer-events-auto relative mx-auto max-w-[95%] lg:max-w-[1400px] bg-arcade-indigo-deep/90 backdrop-blur rounded-full px-5 sm:px-8 py-1.5 flex items-center justify-between gap-3 shadow-md border-2 border-arcade-pink">

        {/* Hidden while the phone menu is open, so it never hangs over the menu */}
        {besideMlhBadge && !mobileMenuOpen && <MlhTrustBadge />}

        <Link
          href="/"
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

        <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-6 xl:gap-8 text-xs font-bold">
          {navLinks.filter((link) => !link.mobileOnly).map((link) => (
            <Link key={link.name} href={screenHref(link.screen)} onClick={(e) => onNavClick(e, link.screen, false)} className="text-white hover:text-arcade-mint transition-colors uppercase tracking-widest">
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
            <Link href={dashboardHref} className="hidden sm:inline-flex px-5 py-1.5 rounded-full text-xs font-black border border-arcade-mint text-arcade-mint hover:bg-arcade-mint hover:text-arcade-bg transition-all uppercase">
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
                <Link href="/login" className="px-3 sm:px-5 py-1.5 rounded-full text-xs font-black border border-arcade-mint text-arcade-mint hover:bg-arcade-mint hover:text-arcade-bg transition-all uppercase">
                  Login
                </Link>
              )}
            </>
          )}

          <button className="lg:hidden text-white p-1" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto lg:hidden mt-3 mx-auto max-w-screen-xl bg-arcade-indigo-deep rounded-3xl px-8 py-6 shadow-xl border-2 border-arcade-pink">
          <nav className="flex flex-col gap-4 text-lg font-bold">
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
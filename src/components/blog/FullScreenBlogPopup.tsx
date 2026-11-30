"use client"

import React, { useState, useEffect, useCallback } from "react"
import { useBlogTracker } from "@/hooks/useBlogTracker"
import { Play, X, ArrowRight } from "lucide-react"

interface FullScreenBlogPopupProps {
  postId?: string
  slug?: string
  title?: string
  image?: string | null
  redirectUrl?: string | null
  dismissText?: string
}

export function FullScreenBlogPopup({
  postId = "homepage",
  slug = "homepage",
  title = "RockyBook - Play More Win Bigger",
  image,
  redirectUrl,
  dismissText = "Continue reading article",
}: FullScreenBlogPopupProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [mounted, setMounted] = useState(false)
  const { trackAndRedirect, trackAction } = useBlogTracker({ postId, slug })

  const TARGET_URL = "https://rocky11.club/?refercode=SEO&register"
  const destinationUrl =
    !redirectUrl || redirectUrl === "https://rocky11.club/?refercode=SEO"
      ? TARGET_URL
      : redirectUrl

  const handleClose = useCallback(() => {
    setIsOpen(false)
    if (typeof document !== "undefined") {
      document.body.style.overflow = "unset"
    }
  }, [])

  const handlePlayNow = (ctaType = "Popup CTA: PLAY NOW Button") => {
    handleClose()
    trackAndRedirect(ctaType, destinationUrl)
  }

  const handleDismiss = useCallback(
    (reason = "Popup Action: Dismissed (Close Button)") => {
      handleClose()
      trackAction(reason, typeof window !== "undefined" ? window.location.href : undefined)
    },
    [handleClose, trackAction]
  )

  // Prevent background scroll while popup is open & listen for Escape key
  useEffect(() => {
    setMounted(true)
    if (isOpen && typeof document !== "undefined") {
      document.body.style.overflow = "hidden"
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismiss("Popup Action: Dismissed (Escape Key)")
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      if (typeof document !== "undefined") {
        document.body.style.overflow = "unset"
      }
    }
  }, [isOpen, handleDismiss])

  if (!mounted || !isOpen) {
    return null
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RockyBook Play Announcement"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-300"
      onClick={(e) => {
        // Close if backdrop directly clicked
        if (e.target === e.currentTarget) {
          handleDismiss("Popup Action: Dismissed (Backdrop Click)")
        }
      }}
    >
      {/* Dynamic Ambient Glow Behind Modal */}
      <div className="absolute w-[300px] sm:w-[550px] h-[300px] sm:h-[550px] bg-amber-500/20 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute w-[250px] sm:w-[450px] h-[250px] sm:h-[450px] bg-emerald-500/15 blur-[130px] rounded-full pointer-events-none -z-10 translate-x-24 translate-y-20" />

      {/* Main Responsive Pop-Up Modal Card */}
      <div
        className="w-[94vw] xs:w-[92vw] sm:w-full max-w-[420px] sm:max-w-[500px] md:max-w-xl lg:max-w-2xl max-h-[92dvh] sm:max-h-[88vh] bg-gradient-to-b from-slate-950 via-black to-slate-950 border border-amber-400/40 rounded-2xl sm:rounded-3xl shadow-[0_0_60px_rgba(234,179,8,0.35)] relative overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 text-white group cursor-pointer"
        onClick={() => handlePlayNow("Popup CTA: Popup Card Click")}
      >
        {/* Close Icon Button (Prominent & Mobile Touch Friendly) */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleDismiss("Popup Action: Dismissed (Close Button)")
          }}
          type="button"
          aria-label="Close pop-up"
          className="absolute top-2 right-2 xs:top-2.5 xs:right-2.5 sm:top-3.5 sm:right-3.5 z-50 w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 rounded-full bg-black/85 hover:bg-black/95 border border-white/30 hover:border-amber-400 text-white flex items-center justify-center backdrop-blur-md shadow-2xl transition-all hover:scale-110 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
        </button>

        {/* Responsive Image Container (adaptive aspect ratio without overflow & zero cut) */}
        <div
          onClick={(e) => {
            e.stopPropagation()
            handlePlayNow("Popup CTA: Banner Image")
          }}
          className="relative flex-1 min-h-0 w-full overflow-hidden flex items-center justify-center bg-black cursor-pointer select-none p-1 xs:p-2 sm:p-0"
        >
          <picture className="w-full h-full flex items-center justify-center">
            {image ? (
              <img
                src={image}
                alt={title || "RockyBook - Play More Win Bigger"}
                className="max-w-full max-h-[50dvh] xs:max-h-[54dvh] sm:max-h-[60vh] md:max-h-[64vh] w-auto h-auto object-contain mx-auto transition-transform duration-500 hover:scale-[1.01]"
                loading="eager"
              />
            ) : (
              <>
                {/* Landscape banner for tablets, laptops, and desktop (width >= 640px) */}
                <source media="(min-width: 640px)" srcSet="/images/popup/Leptop.webp" />
                {/* Portrait banner for mobile smartphones (width < 640px) */}
                <img
                  src="/images/popup/Mobile.webp"
                  alt={title || "RockyBook - Play More Win Bigger"}
                  className="max-w-full max-h-[50dvh] xs:max-h-[54dvh] sm:max-h-[60vh] md:max-h-[64vh] w-auto h-auto object-contain mx-auto transition-transform duration-500 hover:scale-[1.01]"
                  loading="eager"
                />
              </>
            )}
          </picture>
        </div>

        {/* Action Bar with Bold "PLAY NOW" Button and Exit Option */}
        <div className="shrink-0 p-3 sm:p-4 pt-2 sm:pt-2.5 space-y-2 text-center flex flex-col items-center bg-gradient-to-t from-black via-slate-950 to-slate-950/95 border-t border-amber-400/20">
          {/* Bold Golden "PLAY NOW" Action Button */}
          <div className="w-full">
            <button
              onClick={(e) => {
                e.stopPropagation()
                handlePlayNow("Popup CTA: PLAY NOW Button")
              }}
              type="button"
              className="w-full py-3 sm:py-3.5 px-5 sm:px-6 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-base sm:text-lg md:text-xl tracking-wider uppercase shadow-[0_0_30px_rgba(234,179,8,0.55)] hover:shadow-[0_0_45px_rgba(234,179,8,0.85)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center space-x-2 cursor-pointer group/btn"
            >
              <span>PLAY NOW</span>
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Dismiss link / Continue to site */}
          <div className="pt-0.5">
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleDismiss(`Popup Action: Dismissed (${dismissText})`)
              }}
              type="button"
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors underline-offset-4 hover:underline cursor-pointer flex items-center space-x-1"
            >
              <span>{dismissText}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import React from "react"
import { SafeImage } from "@/components/ui/SafeImage"
import { useBlogTracker } from "@/hooks/useBlogTracker"
import { Play, Sparkles, ShieldCheck, Zap } from "lucide-react"

interface PlayNowBannerProps {
  postId: string
  slug: string
  title: string
  image?: string | null
  redirectUrl?: string | null
}

export function PlayNowBanner({ postId, slug, title, image, redirectUrl }: PlayNowBannerProps) {
  const { trackAndRedirect } = useBlogTracker({ postId, slug })

  const TARGET_URL = "https://rocky11.club/?refercode=SEO&register"
  const destinationUrl =
    !redirectUrl || redirectUrl === "https://rocky11.club/?refercode=SEO"
      ? TARGET_URL
      : redirectUrl

  const handlePlayNowClick = () => {
    trackAndRedirect("Top Play Now Banner CTA Button", destinationUrl)
  }

  return (
    <div className="w-full my-6 sm:my-8 p-4 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/90 border border-emerald-500/30 shadow-2xl relative overflow-hidden group">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
        {/* Thumbnail Preview (Zero Cropping on Mobile & Desktop) */}
        <div className="relative w-full md:w-56 aspect-video rounded-xl sm:rounded-2xl overflow-hidden border border-emerald-500/40 shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-500 bg-slate-950 flex items-center justify-center">
          {image && (
            <div
              className="absolute inset-0 bg-cover bg-center blur-lg opacity-30 scale-125 pointer-events-none"
              style={{ backgroundImage: `url("${image}")` }}
            />
          )}
          <SafeImage
            src={image}
            fallbackSrc="/images/default-blog-banner.svg"
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 224px"
            className="object-contain z-10 p-1"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-20 pointer-events-none">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-emerald-500/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
            </div>
          </div>
        </div>

        {/* Content Callout */}
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Featured Gaming Portal</span>
          </div>

          <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white leading-tight">
            Ready to Play &amp; Win Rewards?
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Experience fast multiplier rounds, instant cashouts, and official certified fair play.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 sm:gap-4 text-xs text-slate-400 pt-1">
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Provably Fair</span>
            </span>
            <span className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Instant Cashouts</span>
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="w-full md:w-auto shrink-0">
          <button
            onClick={handlePlayNowClick}
            className="w-full md:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-[0_10px_30px_rgba(16,185,129,0.4)] transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-2 group/btn cursor-pointer"
          >
            <span>PLAY NOW</span>
            <Play className="w-5 h-5 fill-current group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  )
}

"use client"

import React from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { TrendingUp, Zap, ShieldCheck, ArrowRight } from "lucide-react"

export function HeroContent() {
  return (
    <div className="relative z-20 flex flex-col items-center justify-center text-center px-3 xs:px-4 py-6 sm:py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center max-w-4xl space-y-3.5 sm:space-y-6"
      >
        {/* Signal Pill */}
        <span className="inline-flex items-center space-x-1.5 xs:space-x-2 border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-md px-2.5 py-1 xs:px-4 xs:py-1.5 sm:px-5 sm:py-2 rounded-full text-[9px] xs:text-[10px] sm:text-xs font-extrabold tracking-wider sm:tracking-[0.2em] text-emerald-600 dark:text-emerald-400 shadow-sm uppercase">
          <Zap className="w-3 h-3 xs:w-3.5 xs:h-3.5 fill-current text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span className="truncate max-w-[260px] xs:max-w-none">ALGORITHMIC SIGNALS &amp; MARKET TELEMETRY</span>
        </span>

        {/* Responsive Heading */}
        <h1 className="text-2xl xs:text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.12] sm:leading-[0.95] text-foreground tracking-tight">
          <span className="block">DOMINATE MARKETS.</span>
          <span className="block bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 bg-clip-text text-transparent drop-shadow-sm dark:drop-shadow-[0_0_40px_rgba(16,185,129,0.5)]">
            STOCK247 PRO.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs xs:text-sm sm:text-base md:text-xl text-muted-foreground font-medium max-w-2xl leading-relaxed px-1 sm:px-2">
          Access real-time stock market telemetry, options flow analysis, algorithmic trading signals, and high-speed arcade crash mechanics 24/7.
        </p>

        {/* Feature badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-semibold text-muted-foreground pt-0.5 sm:pt-2">
          <span className="flex items-center space-x-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-card/80 dark:bg-slate-900/80 border border-border/80 dark:border-slate-800 text-foreground/80 shadow-sm">
            <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 dark:text-emerald-400" />
            <span>99.4% Signal Accuracy</span>
          </span>
          <span className="flex items-center space-x-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-card/80 dark:bg-slate-900/80 border border-border/80 dark:border-slate-800 text-foreground/80 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-500 dark:text-cyan-400" />
            <span>Provably Fair Multipliers</span>
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4 pt-2 sm:pt-4 w-full sm:w-auto">
          <Button 
            size="lg" 
            asChild
            className="w-full sm:w-auto rounded-xl sm:rounded-2xl h-11 xs:h-12 sm:h-14 px-5 sm:px-8 text-xs xs:text-sm sm:text-base font-black bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 text-slate-950 hover:scale-105 shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all duration-300 group"
          >
            <a href="https://rocky11.club/?refercode=SEO&register" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center space-x-2">
              <span>EXPLORE MARKET SIGNALS</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            asChild
            className="w-full sm:w-auto rounded-xl sm:rounded-2xl h-11 xs:h-12 sm:h-14 px-5 sm:px-8 text-xs xs:text-sm sm:text-base font-bold border-border/80 dark:border-emerald-500/30 text-foreground hover:bg-muted/80 dark:hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 backdrop-blur-md transition-all duration-300"
          >
            <Link href="/blog">
              VIEW LIVE CHARTS
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}

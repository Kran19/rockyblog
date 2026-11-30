"use client"

import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Activity, ArrowUpRight, ShieldCheck, Zap, Lock } from "lucide-react"

export function InteractiveCandleChart() {
  const [pulse, setPulse] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse((prev) => (prev + 1) % 100)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // Simulated Candlesticks Data
  const candles = [
    { height: "h-14 sm:h-16", color: "bg-emerald-500", wickHigh: "h-20 sm:h-24", wickLow: "h-16 sm:h-20", isGreen: true },
    { height: "h-9 sm:h-10", color: "bg-rose-500", wickHigh: "h-12 sm:h-14", wickLow: "h-10 sm:h-12", isGreen: false },
    { height: "h-16 sm:h-20", color: "bg-emerald-500", wickHigh: "h-22 sm:h-28", wickLow: "h-18 sm:h-22", isGreen: true },
    { height: "h-12 sm:h-14", color: "bg-emerald-400", wickHigh: "h-18 sm:h-20", wickLow: "h-14 sm:h-16", isGreen: true },
    { height: "h-7 sm:h-8", color: "bg-rose-500", wickHigh: "h-10 sm:h-12", wickLow: "h-8 sm:h-10", isGreen: false },
    { height: "h-20 sm:h-24", color: "bg-emerald-400", wickHigh: "h-26 sm:h-32", wickLow: "h-20 sm:h-26", isGreen: true },
    { height: "h-15 sm:h-18", color: "bg-emerald-500", wickHigh: "h-20 sm:h-24", wickLow: "h-16 sm:h-20", isGreen: true },
    { height: "h-22 sm:h-28", color: "bg-teal-400", wickHigh: "h-28 sm:h-36", wickLow: "h-24 sm:h-30", isGreen: true },
  ]

  return (
    <div className="relative w-full max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-card/95 dark:bg-slate-950/90 border border-border/80 dark:border-emerald-500/30 p-3 xs:p-4 sm:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_20px_50px_rgba(16,185,129,0.2)] backdrop-blur-xl overflow-hidden group transition-colors">
      {/* Background Holographic Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-[0.04] dark:opacity-40 text-foreground pointer-events-none" />

      {/* Radiant Background Glows */}
      <div className="absolute -top-20 -right-20 w-60 sm:w-80 h-60 sm:h-80 bg-emerald-500/10 dark:bg-emerald-500/20 blur-[100px] sm:blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-60 sm:w-80 h-60 sm:h-80 bg-cyan-500/10 dark:bg-cyan-500/20 blur-[100px] sm:blur-[120px] rounded-full pointer-events-none" />

      {/* Header Stat Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 pb-3 sm:pb-6 border-b border-border/70 dark:border-slate-800/80">
        <div className="flex items-center space-x-2.5 sm:space-x-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm shrink-0">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] xs:text-xs sm:text-sm font-black text-foreground tracking-wide truncate">STOCK247 / MARKET TELEMETRY</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping shrink-0" />
            </div>
            <p className="text-[10px] xs:text-[11px] sm:text-xs text-muted-foreground font-semibold">Live Algorithmic Flow &amp; Signal Matrix</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 sm:space-x-3 text-[9px] xs:text-[10px] sm:text-xs">
          <div className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-muted/80 dark:bg-slate-900 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center space-x-1 sm:space-x-1.5 shrink-0">
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
            <span>ACCURACY 99.4%</span>
          </div>
          <div className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl bg-muted/80 dark:bg-slate-900 border border-border/80 dark:border-slate-700 text-muted-foreground dark:text-slate-300 font-extrabold flex items-center space-x-1 sm:space-x-1.5 shrink-0">
            <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-500 dark:text-cyan-400" />
            <span>PROVABLY FAIR</span>
          </div>
        </div>
      </div>

      {/* Candlestick Visualization Area */}
      <div className="relative z-10 my-3 sm:my-8 h-40 sm:h-56 flex items-end justify-between px-0.5 xs:px-2 sm:px-12 border-b border-border/70 dark:border-slate-800/80 pb-2">
        {/* Dynamic Horizontal Laser Line */}
        <div className="absolute top-1/3 left-0 w-full border-t border-dashed border-emerald-500/40 flex justify-between items-center px-1.5 sm:px-4 text-[8px] xs:text-[9px] sm:text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
          <span className="bg-card dark:bg-slate-900/90 px-1 xs:px-1.5 py-0.5 rounded border border-emerald-500/40 shadow-sm truncate max-w-[170px] xs:max-w-none">BREAKOUT TARGET $585.00</span>
          <span className="bg-emerald-500 text-slate-950 font-bold px-1 xs:px-1.5 py-0.5 rounded animate-pulse shrink-0">+320.5%</span>
        </div>

        {candles.map((candle, index) => (
          <div key={index} className="relative flex flex-col items-center justify-end group/candle cursor-pointer">
            {/* Candle Wick */}
            <div className={`w-0.5 ${candle.wickHigh} ${candle.color} opacity-60 absolute bottom-0`} />

            {/* Candle Body */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`w-3 xs:w-4 sm:w-8 md:w-10 ${candle.height} ${candle.color} rounded-xs sm:rounded-sm relative z-10 shadow-md group-hover/candle:brightness-125 transition-all`}
            />

            {/* Hover Tooltip */}
            <div className="absolute -top-12 opacity-0 group-hover/candle:opacity-100 transition-opacity bg-popover text-popover-foreground text-[10px] font-mono px-2 py-1 rounded border border-border/80 dark:border-emerald-500/40 whitespace-nowrap shadow-xl z-30 pointer-events-none">
              VOL: $14.2M | +{(index + 1) * 1.5}%
            </div>
          </div>
        ))}
      </div>

      {/* Footer Metrics Row */}
      <div className="relative z-10 flex flex-col xs:flex-row items-start xs:items-center justify-between text-[10px] xs:text-[11px] sm:text-xs text-muted-foreground pt-1 sm:pt-2 gap-1.5 sm:gap-4">
        <div className="flex items-center space-x-1.5 sm:space-x-4">
          <span className="flex items-center space-x-1 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>BULLISH MOMENTUM ACTIVE</span>
          </span>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 font-mono text-[9px] xs:text-[10px] sm:text-[11px] text-muted-foreground">
          <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
          <span className="hidden xs:inline">256-BIT ENCRYPTED TELEMETRY STREAM</span>
          <span className="xs:hidden">256-BIT ENCRYPTED</span>
        </div>
      </div>
    </div>
  )
}

"use client"

import React from "react"

export function GradientBackground() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden bg-background dark:bg-[#060606] transition-colors duration-300">
      {/* Radial Dynamic Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[55%] h-[55%] rounded-full bg-emerald-500/15 dark:bg-blue-600/15 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] rounded-full bg-cyan-500/15 dark:bg-blue-500/15 blur-[120px]" />
      
      {/* Subtle Noise Texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.025] dark:opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat"
        }}
      />
    </div>
  )
}

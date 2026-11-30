"use client"

import React, { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

import { GradientBackground } from "./GradientBackground"
import { FloatingParticles } from "./FloatingParticles"
import { TradingTickerBar } from "./TradingTickerBar"
import { HeroContent } from "./HeroContent"
import { InteractiveCandleChart } from "./InteractiveCandleChart"

gsap.registerPlugin(ScrollTrigger)

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Skip Lenis on touch/mobile devices so native scroll & pinch-zoom work cleanly
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      return
    }

    // Initialize Lenis for Desktop Smooth Scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    })

    let rafId = 0
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return (
    <section 
      ref={containerRef} 
      className="relative w-full min-h-screen overflow-x-clip bg-background dark:bg-[#06080D] flex flex-col justify-start gap-2 sm:gap-6 md:gap-8 transition-colors duration-300"
    >
      {/* Top Scrolling Financial Ticker */}
      <TradingTickerBar />

      <GradientBackground />
      <FloatingParticles />
      
      {/* Hero Central Content */}
      <HeroContent />

      {/* Interactive Candlestick Chart Preview */}
      <div className="w-full px-2.5 xs:px-4 sm:px-6 pb-8 sm:pb-16 z-20">
        <InteractiveCandleChart />
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 w-full h-24 sm:h-32 bg-gradient-to-t from-background to-transparent z-30 pointer-events-none" />
    </section>
  )
}

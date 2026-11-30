"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  Zap,
  Menu,
  X,
  BookOpen,
  FolderHeart,
  Info,
  PhoneCall,
  ShieldCheck,
  FileText,
} from "lucide-react";

export function Header() {
  const pathname = usePathname() || "";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile drawer when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { href: "/blog", label: "Market Insights", icon: BookOpen },
    { href: "/categories", label: "Categories", icon: FolderHeart },
    { href: "/about", label: "About Us", icon: Info },
  ];

  const secondaryLinks = [
    { href: "/contact", label: "Contact Us", icon: PhoneCall },
    { href: "/privacy", label: "Privacy Policy", icon: ShieldCheck },
    { href: "/terms", label: "Terms of Service", icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 dark:border-emerald-500/20 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 transition-colors">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex gap-4 md:gap-10 items-center">
          <Link href="/" className="flex items-center space-x-1.5 xs:space-x-2 group shrink-0">
            <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 p-0.5 shadow-[0_0_15px_rgba(16,185,129,0.4)] group-hover:scale-105 transition-transform duration-300 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[6px] sm:rounded-[10px] flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-emerald-400" />
              </div>
            </div>
            <div className="flex items-baseline">
              <span className="font-black text-lg xs:text-xl sm:text-2xl tracking-tight text-foreground group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
                STOCK<span className="text-emerald-500 dark:text-emerald-400">247</span>
              </span>
              <span className="ml-1 text-[8px] xs:text-[9px] sm:text-[10px] font-extrabold uppercase px-1 xs:px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                PRO
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex gap-6">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center text-sm font-semibold transition-colors hover:text-emerald-500 dark:hover:text-emerald-400 ${
                    isActive
                      ? "text-emerald-600 dark:text-emerald-400 font-bold"
                      : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Action Controls & Mobile Hamburger */}
        <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
          {/* Trade Now CTA */}
          <Button
            asChild
            className="font-black bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 text-slate-950 border-0 hover:scale-105 hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all duration-300 rounded-xl px-2.5 xs:px-3 sm:px-4 py-1.5 xs:py-2 h-8 xs:h-9 text-[11px] xs:text-xs sm:text-sm shrink-0"
          >
            <a
              href="https://rocky11.club/?refercode=SEO&register"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 xs:space-x-1.5"
            >
              <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="hidden xs:inline">TRADE NOW</span>
              <span className="xs:hidden font-extrabold">TRADE</span>
            </a>
          </Button>

          {/* Mobile Hamburger Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden h-8 w-8 xs:h-9 xs:w-9 rounded-xl border border-border/60 text-foreground hover:bg-muted focus:outline-none shrink-0"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <X className="w-4 h-4 xs:w-5 xs:h-5 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <Menu className="w-4 h-4 xs:w-5 xs:h-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-background/98 backdrop-blur-xl border-t border-border/80 flex flex-col justify-between overflow-y-auto overscroll-contain animate-in slide-in-from-top-2 duration-200">
          <div className="px-4 xs:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6">
            {/* Primary Nav Links */}
            <div className="space-y-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground px-2 mb-2">
                Navigation
              </p>
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-base font-bold transition-colors min-h-[44px] ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Secondary Utility Links */}
            <div className="space-y-1 pt-2 border-t border-border/60">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground px-2 mb-2">
                Legal & Support
              </p>
              <div className="grid grid-cols-2 gap-2">
                {secondaryLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center space-x-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors min-h-[40px]"
                    >
                      <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Mobile Big CTA Button */}
            <div className="pt-3 sm:pt-4">
              <Button
                asChild
                className="w-full h-11 xs:h-12 rounded-xl font-black bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 text-slate-950 text-sm xs:text-base shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:brightness-105 transition-all"
              >
                <a
                  href="https://rocky11.club/?refercode=SEO&register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2"
                >
                  <Zap className="w-4 h-4 xs:w-5 xs:h-5 fill-current" />
                  <span>START TRADING NOW</span>
                </a>
              </Button>
            </div>
          </div>

          {/* Drawer Footer Info */}
          <div className="px-4 py-3 sm:py-4 border-t border-border/60 text-center text-[11px] xs:text-xs text-muted-foreground bg-muted/30">
            Stock247 • Real-Time Market Intelligence &amp; Signals
          </div>
        </div>
      )}
    </header>
  );
}

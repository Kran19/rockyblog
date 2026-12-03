import React from 'react';
import type { Metadata } from 'next';
import { Target, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { getCanonicalUrl } from '@/lib/seo';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  buildAboutPageSchema,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
} from '@/lib/seo/schema';

export const metadata: Metadata = {
  title: 'About Stock247 - Real-Time Market Intelligence & Signals',
  description: 'Learn more about Stock247 and our mission for real-time market telemetry, options trading analysis, and strategic gaming mechanics.',
  alternates: {
    canonical: getCanonicalUrl('/about'),
  },
  openGraph: {
    title: 'About Stock247 - Real-Time Market Intelligence & Signals',
    description: 'Learn more about Stock247 and our mission for real-time market telemetry, options trading analysis, and strategic gaming mechanics.',
    url: getCanonicalUrl('/about'),
  },
};

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
  ]);

  const aboutPageSchema = buildSchemaGraph([
    buildOrganizationSchema(),
    buildAboutPageSchema({
      name: 'About Stock247',
      description:
        'Learn more about Stock247 and our mission for real-time market telemetry, options trading analysis, and disciplined market strategy.',
      breadcrumbId: breadcrumbSchema?.['@id'],
    }),
    breadcrumbSchema,
  ]);

  return (
    <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 md:py-24">
      <JsonLd data={aboutPageSchema} />
      <div className="text-center mb-12 sm:mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tight mb-4 sm:mb-6 bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400">
          Precision Trading &amp; Market Signals
        </h1>
        <p className="text-base sm:text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto text-balance">
          We believe modern financial markets and high-speed arcade games require identical principles: data discipline, emotional control, and mathematical risk management.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center mb-16 sm:mb-24">
        <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">The Stock247 Edge</h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            At Stock247 (stock-247.com), we view financial markets not as random noise, but as a complex ecosystem of liquidity flows, options gamma, and algorithmic trends. Successful traders don't rely on luck—they rely on data telemetry, strict stop-losses, and proven strategy execution.
          </p>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Sustainable profitability is the byproduct of executing sound statistical edges consistently over time. We provide deep-dive market breakdowns, technical chart analysis, and crash-game multiplier guides to elevate your strategy.
          </p>
        </div>
        <div className="bg-card/90 dark:bg-slate-950/90 rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-border/80 dark:border-emerald-500/30 shadow-xl relative overflow-hidden animate-in fade-in slide-in-from-right-8 duration-1000 transition-colors">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="relative z-10 space-y-6 sm:space-y-8">
            <div className="flex gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="font-bold text-lg sm:text-xl mb-1 text-foreground">Precision Data</h3>
                <p className="text-sm sm:text-base text-muted-foreground">Every price level calculated. Every signal verified.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div>
                <h3 className="font-bold text-lg sm:text-xl mb-1 text-foreground">Market Growth</h3>
                <p className="text-sm sm:text-base text-muted-foreground">Consistent, disciplined portfolio expansion.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="font-bold text-lg sm:text-xl mb-1 text-foreground">24/7 Execution</h3>
                <p className="text-sm sm:text-base text-muted-foreground">High-speed signals and provably fair multipliers.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card/80 dark:bg-slate-950/80 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 border border-border/80 dark:border-emerald-500/20 text-center space-y-4 sm:space-y-6 transition-colors">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-sm">
          <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Disciplined Risk Management</h2>
        <p className="text-sm sm:text-lg text-muted-foreground max-w-3xl mx-auto text-balance leading-relaxed">
          We champion strict risk management across stock trading and arcade gaming. Always risk capital you can afford to lose, define stop-loss parameters, and treat every position like a calculated business decision.
        </p>
      </div>
    </div>
  );
}

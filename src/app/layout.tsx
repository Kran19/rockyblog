import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { SITE_URL } from "@/lib/seo";

const outfit = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#06080D",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Stock247 - Real-Time Market Insights, Stock Signals & Trading Guides",
    template: "%s | Stock247",
  },
  description: "Elite destination for stock market analysis, options trading strategies, algorithmic market insights, and crash game mechanics.",
  openGraph: {
    title: "Stock247 - Real-Time Market Insights, Stock Signals & Trading Guides",
    description: "Elite destination for stock market analysis, options trading strategies, algorithmic market insights, and crash game mechanics.",
    siteName: "Stock247",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stock247 - Real-Time Market Insights & Stock Signals",
    description: "Elite destination for stock market analysis, options trading strategies, algorithmic market insights, and crash game mechanics.",
  },
  verification: {
    google: "GwBrIU3Un37BTLPfnQINBwTKAjWjO4zTcVVAqkvt3Dw",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${outfit.variable} dark antialiased`}>
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=G-8PRK6YRTHS"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>
      <body className={`${outfit.className} min-h-screen flex flex-col bg-background font-sans dark`}>
        <GoogleAnalytics />
        <MetaPixel />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          enableSystem={false}
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next"
import { getCanonicalUrl } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Contact Us - Stock247",
  description: "Get in touch with the Stock247 team for inquiries, feedback, or support.",
  alternates: {
    canonical: getCanonicalUrl("/contact"),
  },
  openGraph: {
    title: "Contact Us - Stock247",
    description: "Get in touch with the Stock247 team for inquiries, feedback, or support.",
    url: getCanonicalUrl("/contact"),
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}

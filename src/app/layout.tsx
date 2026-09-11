import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { getGlobals } from "@/lib/cms";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

// next/font resolves at build time, so this works under `output: 'export'`.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700"],
  variable: "--font-inter-tight",
});

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getGlobals();
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
    description: site.metaDescription,
    alternates: { canonical: "/" },
    icons: {
      icon: [{ url: "/images/debbie-moon-marketing.svg", type: "image/svg+xml" }],
      shortcut: "/images/debbie-moon-marketing.svg",
    },
    openGraph: { type: "website", siteName: `${site.name} — ${site.role}`, title: `${site.name} — ${site.role}`, description: site.metaDescription, url: site.url, images: [{ url: "/og.png", width: 1200, height: 630, alt: site.tagline }] },
    twitter: { card: "summary_large_image", title: `${site.name} — ${site.role}`, description: site.metaDescription, images: ["/og.png"] },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globals = await getGlobals();
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: globals.site.name,
    jobTitle: globals.site.jobTitle,
    description: globals.site.metaDescription,
    url: globals.site.url,
    sameAs: [globals.site.linkedin],
    image: `${globals.site.url}/images/headshot.jpg`,
    alumniOf: { "@type": "CollegeOrUniversity", name: globals.site.alumniOf },
    knowsAbout: [...globals.expertise],
  };
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`}>
      <body>
        <script
          type="application/ld+json"
          // Schema is a build-time constant, not user input.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader site={globals.site} nav={globals.nav} cta={globals.cta} />
        <main id="main">{children}</main>
        <SiteFooter site={globals.site} nav={globals.nav} footerBlurb={globals.footerBlurb} footerLegal={globals.footerLegal} />
      </body>
    </html>
  );
}

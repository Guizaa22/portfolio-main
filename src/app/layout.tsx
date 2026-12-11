import type { Metadata } from "next";
import { Archivo, Newsreader, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeSync } from "@/components/ThemeSync";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Loader } from "@/components/Loader";
import { CursorGlow } from "@/components/CursorGlow";
import { CloudflareAnalytics } from "@/components/CloudflareAnalytics";
import { certifications, profile } from "@/data/portfolio";
import "./globals.css";

// Archivo has a width axis: the same family runs condensed for the big
// headings and normal for interface text.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// Serif for reading text (summaries, descriptions).
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Mohamed Guizani | Cybersecurity Engineering Student · eJPT · eCPPT";
const description =
  "Portfolio of Mohamed Guizani, a cybersecurity engineering student at TEK-UP University in Tunis, Tunisia. eJPT and eCPPT certified: penetration testing, SOC and SIEM/SOAR pipelines, DevSecOps and secure development. Open to opportunities in security.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title: { default: title, template: "%s | Mohamed Guizani" },
  description,
  applicationName: "Mohamed Guizani Portfolio",
  authors: [{ name: profile.name, url: profile.site }],
  creator: profile.name,
  keywords: [
    "Mohamed Guizani",
    "Guizani Mohamed",
    "cybersecurity engineering student",
    "cybersecurity engineer",
    "penetration tester",
    "eJPT",
    "eCPPT",
    "SOC analyst",
    "DevSecOps",
    "API security",
    "TEK-UP",
    "Tunisia",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: "Mohamed Guizani",
    title,
    description,
    locale: "en_US",
    firstName: "Mohamed",
    lastName: "Guizani",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site in Google Search Console.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

// Structured data so search engines can show who this site is about.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${profile.site}/#website`,
      url: profile.site,
      name: "Mohamed Guizani",
      inLanguage: "en",
    },
    {
      "@type": "Person",
      "@id": `${profile.site}/#person`,
      name: profile.name,
      alternateName: "Guizani Mohamed",
      url: profile.site,
      image: `${profile.site}/opengraph-image.png`,
      jobTitle: "Cybersecurity Engineering Student",
      description,
      email: `mailto:${profile.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Tunis", addressCountry: "TN" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "TEK-UP University" },
      sameAs: [profile.github, profile.linkedin],
      knowsAbout: ["Penetration testing", "API security", "SOC operations", "SIEM", "DevSecOps", "Network security"],
      hasCredential: certifications.map((c) => ({
        "@type": "EducationalOccupationalCredential",
        name: `${c.name} (${c.short})`,
        credentialCategory: "certification",
        url: c.verifyUrl,
        dateCreated: c.issued,
        expires: c.validUntil,
        recognizedBy: { "@type": "Organization", name: c.issuer },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>{/* Ensure no whitespace/newline before body */}
      <head>
        {/* Set the explicit theme choice and the intro-seen flag before paint to avoid flashes */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var d=document.documentElement;d.dataset.mode=localStorage.getItem('theme')||'system';if(sessionStorage.getItem('intro-seen')==='1')d.dataset.seen='1';}catch(e){}",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className={`${archivo.variable} ${newsreader.variable} ${geistMono.variable} antialiased min-h-screen bg-background font-sans flex flex-col`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeSync />
          <SmoothScroll />
          <Loader />
          <ScrollProgress />
          <Header />
          <main className="flex-grow pt-16">{children}</main>
          <Footer />
          <CursorGlow />
        </ThemeProvider>
        <CloudflareAnalytics />
      </body>{/* Ensure no whitespace/newline after body */}
    </html>
  );
}

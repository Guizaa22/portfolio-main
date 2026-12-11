import Script from "next/script";

/**
 * Cloudflare Web Analytics: privacy-first visitor stats (no cookies, no
 * fingerprinting). Shows page views, visits, referrers, countries, browsers,
 * devices and Core Web Vitals in the Cloudflare dashboard.
 *
 * The site token comes from NEXT_PUBLIC_CF_BEACON_TOKEN (Vercel → Settings →
 * Environment Variables). Without it, or outside production builds, nothing
 * loads, so `next dev` stays untracked.
 */
export function CloudflareAnalytics() {
  const token = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;
  if (process.env.NODE_ENV !== "production" || !token) return null;

  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
      // spa: true counts client-side route changes (Next.js navigation) as page views.
      data-cf-beacon={JSON.stringify({ token, spa: true })}
    />
  );
}

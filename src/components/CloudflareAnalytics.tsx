import Script from "next/script";

/**
 * Cloudflare Web Analytics: privacy-first visitor stats (no cookies, no
 * fingerprinting). Shows page views, visits, referrers, countries, browsers,
 * devices and Core Web Vitals in the Cloudflare dashboard.
 *
 * The site token is public by design (it ships in every page), so it lives
 * here as the default; NEXT_PUBLIC_CF_BEACON_TOKEN overrides it. Only
 * production builds load the beacon, so `next dev` stays untracked.
 */
const DEFAULT_TOKEN = "";

export function CloudflareAnalytics() {
  if (process.env.NODE_ENV !== "production") return null;
  const token = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN || DEFAULT_TOKEN;

  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
      // spa: true counts client-side route changes (Next.js navigation) as page views.
      data-cf-beacon={JSON.stringify({ token, spa: true })}
    />
  );
}

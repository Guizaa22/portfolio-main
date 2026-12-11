import Script from "next/script";

/**
 * Cloudflare Web Analytics: privacy-first visitor stats (no cookies, no
 * fingerprinting). Shows page views, visits, referrers, countries, browsers,
 * devices and Core Web Vitals in the Cloudflare dashboard.
 *
 * Set NEXT_PUBLIC_CF_BEACON_TOKEN (Vercel → Settings → Environment Variables)
 * to the site token from Cloudflare → Analytics & Logs → Web Analytics.
 * Without it nothing loads, so local development stays untracked.
 */
export function CloudflareAnalytics() {
  const token = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;
  if (!token) return null;

  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
      // spa: true counts client-side route changes (Next.js navigation) as page views.
      data-cf-beacon={JSON.stringify({ token, spa: true })}
    />
  );
}

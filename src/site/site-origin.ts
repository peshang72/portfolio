/** The environment, as process.env: SITE_URL and VERCEL_PROJECT_PRODUCTION_URL are read. */
type OriginEnv = Partial<Record<string, string>>;

/**
 * The site's origin, which absolute URLs (canonical links, the sitemap, link
 * previews) are built on: SITE_URL when set (a custom domain), else the
 * production domain Vercel provides, else the local dev server. A SITE_URL
 * that is not a bare http(s) origin is refused, so a typo fails the build
 * instead of every page.
 */
export function siteOrigin(env: OriginEnv): string {
  if (env.SITE_URL) {
    const url = URL.parse(env.SITE_URL);
    if (!url || !["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash) {
      throw new Error(`SITE_URL must be an origin like "https://example.com", not "${env.SITE_URL}".`);
    }
    return url.origin;
  }
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** This deployment's origin. */
export const origin = siteOrigin(process.env);

/**
 * Every environment variable the site reads (see .env.example), grouped for the
 * admin Settings page. Only whether each one is set is ever shown, never its value.
 */

export type EnvVar = {
  name: string;
  purpose: string;
  /** "server" values stay on the server; "public" ones are built into the pages. */
  scope: "public" | "server";
  /** Not read by the site yet: needed for the planned database and admin sign-in. */
  planned?: boolean;
};

export const ENV_GROUPS: { title: string; vars: EnvVar[] }[] = [
  {
    title: "Site",
    vars: [
      { name: "NEXT_PUBLIC_SITE_URL", purpose: "Address of the live site, used for links, sharing and the QR code", scope: "public" },
      { name: "NEXT_PUBLIC_QR_TARGET_URL", purpose: "Where the QR code points; blank = the site's /guide page", scope: "public" },
      { name: "NEXT_PUBLIC_LOGO_SRC", purpose: "Official logo file; blank = the logo in /public/brand", scope: "public" },
      { name: "NEXT_PUBLIC_LOGO_LIGHT_SRC", purpose: "Logo for dark backgrounds; blank = the light logo in /public/brand", scope: "public" },
    ],
  },
  {
    title: "Contact and social",
    vars: [
      { name: "NEXT_PUBLIC_CONTACT_EMAIL", purpose: "Visitor email shown in the footer and on Contact Us", scope: "public" },
      { name: "NEXT_PUBLIC_CONTACT_PHONE", purpose: "Visitor phone; blank = the official visitor line", scope: "public" },
      { name: "NEXT_PUBLIC_CONTACT_ADDRESS", purpose: "Postal address shown in the footer", scope: "public" },
      { name: "NEXT_PUBLIC_SOCIAL_INSTAGRAM", purpose: "Instagram link; blank = the official Wildwoods profile", scope: "public" },
      { name: "NEXT_PUBLIC_SOCIAL_FACEBOOK", purpose: "Facebook link; blank = the official Wildwoods page", scope: "public" },
      { name: "NEXT_PUBLIC_SOCIAL_YOUTUBE", purpose: "YouTube link; blank = the official Wildwoods channel", scope: "public" },
      { name: "NEXT_PUBLIC_SOCIAL_TIKTOK", purpose: "TikTok link; blank = the official Wildwoods profile", scope: "public" },
    ],
  },
  {
    title: "Policies",
    vars: [
      { name: "NEXT_PUBLIC_PRIVACY_URL", purpose: "Official privacy policy; blank = the page under /legal", scope: "public" },
      { name: "NEXT_PUBLIC_TERMS_URL", purpose: "Official terms of use; blank = the page under /legal", scope: "public" },
      { name: "NEXT_PUBLIC_ACCESSIBILITY_URL", purpose: "Official accessibility statement; blank = the page under /legal", scope: "public" },
    ],
  },
  {
    title: "Map",
    vars: [
      { name: "NEXT_PUBLIC_MAP_TILE_URL", purpose: "Map tile provider; blank = OpenStreetMap (previews only, not for launch)", scope: "public" },
      { name: "NEXT_PUBLIC_MAP_ATTRIBUTION", purpose: "Credit line required by the map provider", scope: "public" },
    ],
  },
  {
    title: "Services",
    vars: [
      { name: "ANTHROPIC_API_KEY", purpose: "AI guide; blank = the chat uses its ready-made answers", scope: "server" },
      { name: "NEWSLETTER_WEBHOOK_URL", purpose: "Where newsletter sign-ups are sent; blank = not stored", scope: "server" },
    ],
  },
  {
    title: "Admin live data (planned)",
    vars: [
      { name: "DATABASE_URL", purpose: "PostgreSQL connection for analytics and inquiries", scope: "server", planned: true },
      { name: "ANALYTICS_INGEST_SECRET", purpose: "Signs events accepted by the collection endpoint", scope: "server", planned: true },
      { name: "ADMIN_AUTH_SECRET", purpose: "Session secret for admin sign-in", scope: "server", planned: true },
      { name: "NEXT_PUBLIC_ANALYTICS_ENABLED", purpose: "Turns the consent-aware tracker on in the browser", scope: "public", planned: true },
    ],
  },
];

/** Which variables have a value. Server only: returns booleans, never values. */
export function envStatus(): Record<string, boolean> {
  return Object.fromEntries(ENV_GROUPS.flatMap((g) => g.vars).map((v) => [v.name, Boolean(process.env[v.name]?.trim())]));
}

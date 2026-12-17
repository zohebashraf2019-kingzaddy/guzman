const preview = process.env.NEXT_PUBLIC_SITE_MODE !== "production";

// Old WordPress URLs on gzmpartyrentals.com -> new routes (see docs/REDIRECTS.md)
const productMap = {
  "8-foot-regtangular-table": "table-8ft-rect",
  "white-resin-chair": "chair-white-resin",
  "60-round-table-8-chair-set": "set-round-8",
  "set-rectangle-table-8-white-plastic-chair": "set-rect-8",
  "mini-combo-dry-rental": "mini-combo-dry",
  "redline-rapids-water-slide-18ft-rental": "redline-rapids-18",
  "palm-wave-water-slide-16ft-rental": "palm-wave-16",
  "dolphin-water-slide-15ft-rental": "dolphin-15",
};
const catMap = {
  "tables-chair": "tables-chairs",
  "bounce-houses": "bounce-houses",
  "combo-bounce-house": "combos",
  "water-slides": "water-slides",
  tablecloths: "linens",
  tents: "tents",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      ...Object.entries(productMap).map(([from, to]) => ({ source: `/product/${from}`, destination: `/en/rentals/${to}`, permanent: true })),
      ...Object.entries(catMap).map(([from, to]) => ({ source: `/rentals/${from}`, destination: `/en/rentals?cat=${to}`, permanent: true })),
      { source: "/shop", destination: "/en/rentals", permanent: true },
      { source: "/home-2", destination: "/en/contact", permanent: true },
      { source: "/contact-us", destination: "/en/contact", permanent: true },
    ];
  },
  async headers() {
    return preview ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }] : [];
  },
};
export default nextConfig;

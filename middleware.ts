import { NextResponse, type NextRequest } from "next/server";

// Sends un-prefixed paths to a locale. Spanish browsers land on /es.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/(en|es)(\/|$)/.test(pathname)) return NextResponse.next();
  const pref = req.cookies.get("gzm-lang")?.value;
  const accept = req.headers.get("accept-language") ?? "";
  const lang = pref === "es" || pref === "en" ? pref : /^es\b/i.test(accept) ? "es" : "en";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|gzm|api|favicon|icon|apple-icon|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
};

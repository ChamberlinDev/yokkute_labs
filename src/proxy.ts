import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

const LOCALE_COOKIE = "yk_locale";
const SESSION_COOKIE = "yk_session";
/** Écrans d'accès au back-office, ouverts sans session. */
const PUBLIC_ADMIN_PATHS = new Set(["/admin/login", "/admin/forgot-password", "/admin/reset-password"]);

function preferredLocale(request: NextRequest): Locale {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookie)) return cookie;
  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const lang = part.split(";")[0]?.trim().slice(0, 2).toLowerCase();
    if (isLocale(lang)) return lang;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // ── Back-office : vérification optimiste (la vraie vérification se fait côté serveur)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (PUBLIC_ADMIN_PATHS.has(pathname)) return NextResponse.next();
    if (!request.cookies.has(SESSION_COOKIE)) {
      const url = new URL("/admin/login", request.url);
      if (pathname !== "/admin") url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // ── Site public : toutes les pages sont préfixées par la langue (/fr, /en)
  const segment = pathname.split("/")[1];
  if (isLocale(segment)) {
    const response = NextResponse.next();
    if (request.cookies.get(LOCALE_COOKIE)?.value !== segment) {
      response.cookies.set(LOCALE_COOKIE, segment, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return response;
  }

  // Anciennes URL du site (/contact, /a-propos…) et racine → version localisée
  const url = new URL(`/${preferredLocale(request)}${pathname === "/" ? "" : pathname}${search}`, request.url);
  return NextResponse.redirect(url, pathname === "/" ? 307 : 308);
}

export const config = {
  matcher: ["/((?!api|media|_next|icon|apple-icon|brand|images|robots.txt|sitemap.xml|manifest.webmanifest|.*\\..*).*)"],
};

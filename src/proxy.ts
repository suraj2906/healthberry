import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

// Protects the clinician dashboard and patient-data APIs. The patient
// submission POST stays public so the tablet can save without logging in.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public paths.
  if (pathname.startsWith("/clinician/login")) return NextResponse.next();
  if (pathname.startsWith("/api/auth")) return NextResponse.next();
  if (pathname === "/api/submissions" && req.method === "POST") {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const authed = token && token === (process.env.AUTH_SECRET ?? "dev-secret");
  if (authed) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/clinician/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/clinician/:path*",
    "/api/submissions",
    "/api/submissions/:path*",
    "/api/form-template",
    "/api/form-template/:path*",
  ],
};

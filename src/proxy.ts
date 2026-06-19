import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";
import type { SessionData } from "./lib/session";

const sessionOptions = {
  password: process.env.SESSION_SECRET || "change-me-to-a-random-string-at-least-32-chars",
  cookieName: "lorry-booking-session",
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
};

export async function proxy(request: NextRequest) {
  const response = NextResponse.next();

  const cookies = {
    get: (name: string) => {
      const cookie = request.cookies.get(name);
      return cookie ? { name: cookie.name, value: cookie.value } : undefined;
    },
    set: () => {},
  };

  const session = await getIronSession<SessionData>(cookies, sessionOptions);

  const path = request.nextUrl.pathname;

  if (path.startsWith("/admin")) {
    if (!session.userId || session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (path.startsWith("/dashboard") || path.startsWith("/book")) {
    if (!session.userId) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if ((path === "/login" || path === "/register") && session.userId) {
    if (session.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/book/:path*", "/login", "/register"],
};

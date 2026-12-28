import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = Boolean(session?.user && !session.error);
  const isAdmin =
    session?.user?.role === "DEMO_ADMIN" ||
    session?.user?.role === "ADMIN" ||
    session?.user?.role === "SUPERADMIN";

  if (pathname === "/login") {
    if (isLoggedIn && isAdmin) {
      return NextResponse.redirect(new URL("/", req.nextUrl.origin));
    }
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    if (pathname !== "/") {
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (!isAdmin) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("error", "forbidden");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.svg$|.*\\.jpg$|.*\\.png$).*)"],
};

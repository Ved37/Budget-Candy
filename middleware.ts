import { type NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options as CookieOptions);
          });
        },
      },
    },
  );

  // Refresh session if expired - required for Server Components
  await supabase.auth.getSession();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Define protected routes that require authentication
  const protectedRoutes = [
    "/dashboard",
    "/accounts",
    "/expenses",
    "/income",
    "/debt",
    "/gic",
    "/savings",
    "/investments",
    "/settings",
    "/yearly",
  ];

  // Define public auth routes (login, register) that should redirect authenticated users
  const authRoutes = ["/login", "/register"];

  const pathname = request.nextUrl.pathname;

  // Check if current path is a protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/"),
  );

  // Check if current path is an auth route
  const isAuthRoute = authRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/"),
  );

  // If user is not authenticated and trying to access a protected route, redirect to login
  if (isProtectedRoute && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user is authenticated and trying to access an auth route, redirect to dashboard
  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // If user is authenticated, allow access and update cookies
  if (user) {
    response.headers.set("x-user-id", user.id);
  }

  return response;
}

export const config = {
  // Match all request paths except for the ones starting with the following:
  // _next/static (static files)
  // _next/image (image optimization files)
  // favicon.ico (favicon file)
  // public (public files)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public).*)"],
};

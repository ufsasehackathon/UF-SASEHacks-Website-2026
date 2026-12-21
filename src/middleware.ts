import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isMachineId, screenHref } from "@/lib/screens";
import { LOGIN_ENABLED } from "@/lib/constants";
import { isLoginOnlyPath } from "@/lib/loginGate";

export async function middleware(req: NextRequest) {
  // Old links to a cabinet's screen (/?screen=faq) now go to its page.
  const screen = req.nextUrl.searchParams.get("screen");
  if (req.nextUrl.pathname === "/" && isMachineId(screen)) {
    return NextResponse.redirect(new URL(screenHref(screen), req.url), 307);
  }

  // Login closed (production before launch): no sign-in, callback or dashboards, even with an
  // old session. They all go home.
  if (!LOGIN_ENABLED && isLoginOnlyPath(req.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/", req.url), 307);
  }

  const res = NextResponse.next({ request: { headers: req.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value;
        },
        set(name: string, value: string, _options) {
          req.cookies.set(name, value);
          res.cookies.set(name, value, _options);
        },
        remove(name: string, _options) {
          req.cookies.set(name, "");
          res.cookies.set(name, "", _options);
        },
      },
    }
  );

  await supabase.auth.getUser(); // refresh session if needed
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|api/faq).*)"],
};

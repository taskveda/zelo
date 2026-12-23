import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  if (error) return NextResponse.redirect(`${origin}/app?connected=error&reason=${encodeURIComponent(error)}`);
  if (!code) return NextResponse.redirect(`${origin}/app?connected=error&reason=missing_code`);

  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const redirectUri = process.env.META_REDIRECT_URI || `${origin}/api/auth/instagram/callback`;
  if (!appId || !appSecret) return NextResponse.redirect(`${origin}/app?connected=error&reason=missing_env`);

  // Exchange code for short-lived token
  const tokenUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
  tokenUrl.searchParams.set("client_id", appId);
  tokenUrl.searchParams.set("redirect_uri", redirectUri);
  tokenUrl.searchParams.set("client_secret", appSecret);
  tokenUrl.searchParams.set("code", code);

  const tokenRes = await fetch(tokenUrl.toString());
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    return NextResponse.redirect(`${origin}/app?connected=error&reason=token_exchange_failed`);
  }

  // Store token in httpOnly cookie for now (production should use DB + encrypted storage)
  const res = NextResponse.redirect(`${origin}/app?connected=1`);
  res.cookies.set("ig_access_token", tokenData.access_token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 60 });
  return res;
}

import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const appId = process.env.META_APP_ID;
  const redirectUri = process.env.META_REDIRECT_URI || new URL("/api/auth/instagram/callback", request.url).toString();
  if (!appId) {
    return NextResponse.json({ error: "Missing META_APP_ID. Set META_APP_ID, META_APP_SECRET, META_REDIRECT_URI in environment variables." }, { status: 400 });
  }
  const scope = [
    "instagram_basic",
    "instagram_manage_messages",
    "instagram_manage_comments",
    "pages_show_list",
    "pages_read_engagement",
    "business_management",
  ].join(",");
  const url = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  url.searchParams.set("client_id", appId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", scope);
  url.searchParams.set("response_type", "code");
  return NextResponse.redirect(url.toString());
}

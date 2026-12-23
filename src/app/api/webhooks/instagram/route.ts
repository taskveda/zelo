import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;
  if (mode === "subscribe" && token && verifyToken && token === verifyToken) {
    return new NextResponse(challenge || "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  // Receive Instagram/Meta webhook events here.
  // For production: verify X-Hub-Signature-256, parse event, match automation, send DM via Graph API.
  const body = await request.json().catch(() => null);
  console.log("instagram_webhook_event", JSON.stringify(body));
  return NextResponse.json({ received: true });
}

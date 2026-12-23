import { NextResponse } from "next/server";
import crypto from "crypto";
import { buildReply, matchAutomation, sendInstagramMessage } from "@/lib/instagram";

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

function verifySignature(raw: string, header: string | null) {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !header) return true; // skip if not configured
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(header));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const raw = await request.text();
  const sig = request.headers.get("x-hub-signature-256");
  if (!verifySignature(raw, sig)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const body = JSON.parse(raw || "{}");
  console.log("instagram_webhook_event", JSON.stringify(body));

  const results: any[] = [];

  for (const entry of body.entry || []) {
    // Instagram comment changes
    for (const change of entry.changes || []) {
      if (change.field === "comments" || change.field === "feed") {
        const value = change.value || {};
        const text = value.text || value.message || "";
        const commentId = value.comment_id || value.id;
        const fromId = value.from?.id;
        if (!text) continue;
        const rule = matchAutomation(text, "comment");
        if (!rule) {
          results.push({ type: "comment", commentId, matched: false });
          continue;
        }
        const message = buildReply(rule);
        try {
          const data = await sendInstagramMessage({ commentId, recipientId: fromId, message });
          results.push({ type: "comment", commentId, matched: true, sent: true, data });
        } catch (e: any) {
          console.error("send_error", e?.message);
          results.push({ type: "comment", commentId, matched: true, sent: false, error: e?.message });
        }
      }
    }

    // Messaging events (DMs)
    for (const msg of entry.messaging || []) {
      const text = msg.message?.text;
      const senderId = msg.sender?.id;
      if (!text || !senderId || msg.message?.is_echo) continue;
      const rule = matchAutomation(text, "message");
      if (!rule) {
        results.push({ type: "message", senderId, matched: false });
        continue;
      }
      const message = buildReply(rule);
      try {
        const data = await sendInstagramMessage({ recipientId: senderId, message });
        results.push({ type: "message", senderId, matched: true, sent: true, data });
      } catch (e: any) {
        console.error("send_error", e?.message);
        results.push({ type: "message", senderId, matched: true, sent: false, error: e?.message });
      }
    }
  }

  return NextResponse.json({ received: true, results });
}

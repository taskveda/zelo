import { NextResponse } from "next/server";
import { buildReply, getAutomations, matchAutomation, sendInstagramMessage } from "@/lib/instagram";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const text = body.text || "GUIDE";
  const recipientId = body.recipient_id || body.recipientId;
  const commentId = body.comment_id || body.commentId;

  if (!recipientId && !commentId) {
    return NextResponse.json({ error: "Provide recipient_id or comment_id" }, { status: 400 });
  }

  const rule = matchAutomation(text, commentId ? "comment" : "message");
  if (!rule) return NextResponse.json({ error: "No matching automation rule", automations: getAutomations() }, { status: 404 });

  const message = buildReply(rule);
  try {
    const data = await sendInstagramMessage({ recipientId, commentId, message });
    return NextResponse.json({ ok: true, matched: rule, message, data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, matched: rule, message, error: e?.message || String(e) }, { status: 500 });
  }
}

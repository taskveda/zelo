export type AutomationRule = {
  id: string;
  keyword: string; // "(any)" or keyword
  trigger: "comment" | "message" | "any";
  reply: string;
  link?: string;
  active: boolean;
};

function getToken() {
  return process.env.IG_ACCESS_TOKEN || process.env.META_PAGE_ACCESS_TOKEN || "";
}

function getIgUserId() {
  return process.env.IG_USER_ID || process.env.INSTAGRAM_USER_ID || "";
}

export function getAutomations(): AutomationRule[] {
  const raw = process.env.IG_AUTOMATIONS_JSON;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  // default rule
  return [
    { id: "default", keyword: "(any)", trigger: "any", reply: "Hey! Thanks for reaching out. Here’s your link:", link: process.env.IG_DEFAULT_LINK || "", active: true },
  ];
}

export function matchAutomation(text: string, trigger: "comment" | "message"): AutomationRule | null {
  const rules = getAutomations().filter((r) => r.active && (r.trigger === trigger || r.trigger === "any"));
  const lower = (text || "").toLowerCase();
  // exact keyword match first
  for (const r of rules) {
    if (r.keyword !== "(any)" && lower.includes(r.keyword.toLowerCase())) return r;
  }
  // fallback to (any)
  return rules.find((r) => r.keyword === "(any)") || null;
}

export async function sendInstagramMessage(params: {
  recipientId?: string;
  commentId?: string;
  message: string;
}) {
  const token = getToken();
  const igUserId = getIgUserId();
  if (!token) throw new Error("Missing IG_ACCESS_TOKEN (or META_PAGE_ACCESS_TOKEN) env var");
  if (!igUserId) throw new Error("Missing IG_USER_ID env var");

  const body: any = {
    recipient: params.commentId ? { comment_id: params.commentId } : { id: params.recipientId },
    message: { text: params.message },
  };

  const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Instagram API error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export function buildReply(rule: AutomationRule) {
  const parts = [rule.reply?.trim()].filter(Boolean);
  if (rule.link) parts.push(rule.link);
  return parts.join("\n");
}

import { NextResponse } from "next/server";
import { getAutomations } from "@/lib/instagram";

export async function GET() {
  return NextResponse.json({
    ok: true,
    configured: {
      META_APP_ID: !!process.env.META_APP_ID,
      META_APP_SECRET: !!process.env.META_APP_SECRET,
      META_WEBHOOK_VERIFY_TOKEN: !!process.env.META_WEBHOOK_VERIFY_TOKEN,
      IG_ACCESS_TOKEN: !!(process.env.IG_ACCESS_TOKEN || process.env.META_PAGE_ACCESS_TOKEN),
      IG_USER_ID: !!process.env.IG_USER_ID,
      IG_AUTOMATIONS_JSON: !!process.env.IG_AUTOMATIONS_JSON,
    },
    automations: getAutomations(),
    note: "Set missing env vars in Vercel to enable real Instagram auto-DMs.",
  });
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type Trigger = "Post comment" | "Reel comment" | "Story reply" | "Story mention" | "Inbox keyword";
type Automation = {
  id: string;
  name: string;
  trigger: Trigger;
  keyword: string;
  dm: string;
  link: string;
  sent: number;
  clicks: number;
  active: boolean;
};

type EventType = "trigger_received" | "auto_dm_sent" | "duplicate_blocked" | "button_clicked" | "link_delivered" | "followup_sent" | "user_replied" | "no_match";
type Event = { id: string; at: string; who: string; type: EventType; detail: string };
type Msg = { from: "bot" | "user"; text: string; at: string; button?: { label: string; action: "send_link" } };
type Thread = { who: string; automationId: string; automationName: string; keyword: string; link: string; messages: Msg[]; linkSent: boolean; followedUp: boolean };

const seed: Automation[] = [
  { id: "a1", name: "Free guide delivery", trigger: "Reel comment", keyword: "GUIDE", link: "https://zelo.app/g/free-guide", dm: "Hey there! I'm so happy you're here, thanks so much for your interest 😊\n\nClick below and I'll send you the link in just a sec ✨", sent: 1204, clicks: 688, active: true },
  { id: "a2", name: "Story mention thank-you", trigger: "Story mention", keyword: "(any)", link: "https://zelo.app/g/thanks", dm: "Hey! Thanks so much for the mention 🧡\n\nTap below and I'll send your gift link.", sent: 842, clicks: 311, active: true },
  { id: "a3", name: "Pricing request", trigger: "Post comment", keyword: "PRICE", link: "https://zelo.app/pricing", dm: "Hey! 👋 Great question.\n\nClick below and I'll send our pricing right over.", sent: 435, clicks: 290, active: true },
  { id: "a4", name: "Affiliate link drop", trigger: "Story reply", keyword: "LINK", link: "https://zelo.app/g/shop", dm: "Hey! So glad you asked ✨\n\nClick below and I'll send the link in just a sec.", sent: 219, clicks: 140, active: false },
];

const nowTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const uid = () => Math.random().toString(36).slice(2, 9);

const initialEvents: Event[] = [
  { id: uid(), at: "2m ago", who: "@sana.creates", type: "link_delivered", detail: "Link delivered for “Free guide delivery”" },
  { id: uid(), at: "2m ago", who: "@sana.creates", type: "auto_dm_sent", detail: "Auto DM sent (keyword: GUIDE)" },
  { id: uid(), at: "5m ago", who: "@mike.designs", type: "link_delivered", detail: "Link delivered for “Story mention thank-you”" },
  { id: uid(), at: "5m ago", who: "@mike.designs", type: "auto_dm_sent", detail: "Auto DM sent (story mention)" },
  { id: uid(), at: "12m ago", who: "@priya.fit", type: "followup_sent", detail: "Follow-up sent: “Did you check it out?”" },
];

function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-bold tracking-tight text-[#161614]">
      <img src="/zelo-logo.png" alt="Zelo logo" width={28} height={28} className="rounded-md" />
      <span className="text-[1.15rem]">Zelo</span>
    </Link>
  );
}

const eventLabel: Record<EventType, string> = {
  trigger_received: "Trigger received",
  auto_dm_sent: "Auto DM sent",
  duplicate_blocked: "Duplicate blocked",
  button_clicked: "Button clicked",
  link_delivered: "Link delivered",
  followup_sent: "Follow-up sent",
  user_replied: "User replied",
  no_match: "No match",
};
const eventColor: Record<EventType, string> = {
  trigger_received: "bg-[#EEF0FF] text-[#4A54C9]",
  auto_dm_sent: "bg-[#EEF7D6] text-[#5E7A18]",
  duplicate_blocked: "bg-[#FFF3CD] text-[#9A6700]",
  button_clicked: "bg-[#EAF6FF] text-[#1A6AA6]",
  link_delivered: "bg-[#EEF7D6] text-[#5E7A18]",
  followup_sent: "bg-[#F4FAE3] text-[#6A8A1E]",
  user_replied: "bg-[#F0ECE8] text-[#5A524A]",
  no_match: "bg-[#F5F5F2] text-[#6B6B66]",
};

export default function AppPage() {
  const [tab, setTab] = useState<"overview" | "automations" | "tracking" | "leads" | "safety">("overview");
  const [items, setItems] = useState<Automation[]>(seed);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", trigger: "Post comment" as Trigger, keyword: "", dm: "", link: "" });
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThread, setActiveThread] = useState<string | null>(null);
  const [simHandle, setSimHandle] = useState("@new.follower");
  const [simText, setSimText] = useState("GUIDE");
  const [replyText, setReplyText] = useState("");
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const recentSendsRef = useRef<number[]>([]); // timestamps for rate-limit pacing
  const linkingRef = useRef<Set<string>>(new Set());
  const sentKeysRef = useRef<Set<string>>(new Set()); // dedupe: whoLower::automationId
  const followedUpRef = useRef<Set<string>>(new Set()); // whoLower::automationId
  const optedOutRef = useRef<Set<string>>(new Set()); // whoLower

  const [igHandle, setIgHandle] = useState<string>("");
  const [igInput, setIgInput] = useState("");
  const [showConnect, setShowConnect] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zelo_ig");
      if (saved) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage on mount
        setIgHandle(saved);
      } else {
         
        setShowConnect(true);
      }
    } catch {}
  }, []);

  function connectIg() {
    const v = igInput.trim().replace(/^@/, "");
    if (!v) { notify("Enter your Instagram username."); return; }
    const handle = "@" + v;
    setIgHandle(handle);
    try { localStorage.setItem("zelo_ig", handle); } catch {}
    setShowConnect(false);
    setIgInput("");
    log(handle, "trigger_received", `Instagram account connected: ${handle}`);
    notify(`Connected ${handle} ✓`);
  }
  function disconnectIg() {
    try { localStorage.removeItem("zelo_ig"); } catch {}
    log(igHandle || "@account", "trigger_received", `Instagram account disconnected: ${igHandle}`);
    setIgHandle("");
    setShowConnect(true);
    notify("Instagram account disconnected.");
  }

  const stats = useMemo(() => {
    const sent = items.reduce((a, b) => a + b.sent, 0);
    const clicks = items.reduce((a, b) => a + b.clicks, 0);
    const active = items.filter((i) => i.active).length;
    const followups = events.filter((e) => e.type === "followup_sent").length;
    return { sent, clicks, active, leads: Math.round(clicks * 0.34), followups };
  }, [items, events]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }
  function log(who: string, type: EventType, detail: string) {
    setEvents((prev) => [{ id: uid(), at: nowTime(), who, type, detail }, ...prev].slice(0, 100));
  }
  function pushMsg(who: string, msg: Msg) {
    setThreads((prev) => prev.map((t) => t.who === who ? { ...t, messages: [...t.messages, msg] } : t));
  }
  function patchThread(who: string, patch: Partial<Thread>) {
    setThreads((prev) => prev.map((t) => t.who === who ? { ...t, ...patch } : t));
  }

  function scheduleFollowup(who: string, automationId: string) {
    const key = `${who.toLowerCase()}::${automationId}`;
    if (timers.current[key] || followedUpRef.current.has(key)) return;
    if (optedOutRef.current.has(who.toLowerCase())) return;
    timers.current[key] = setTimeout(() => {
      if (followedUpRef.current.has(key) || optedOutRef.current.has(who.toLowerCase())) return;
      followedUpRef.current.add(key);
      setThreads((prev) => {
        const t = prev.find((x) => x.who === who && x.automationId === automationId);
        if (!t || t.followedUp || !t.linkSent) return prev;
        return prev.map((x) => x.who === who && x.automationId === automationId ? { ...x, followedUp: true, messages: [...x.messages, { from: "bot", text: "Did you check it out? 😊", at: nowTime() }] } : x);
      });
      setEvents((prev) => [{ id: uid(), at: nowTime(), who, type: "followup_sent" as EventType, detail: "Follow-up sent: \"Did you check it out?\"" }, ...prev].slice(0, 100));
      setToast(`Follow-up sent to ${who} ✓`);
      setTimeout(() => setToast(null), 2400);
    }, 8000);
  }

  function simulate() {
    const text = simText.trim();
    const who = simHandle.trim() || "@someone";
    if (!text) { notify("Type a comment to simulate."); return; }
    if (optedOutRef.current.has(who.toLowerCase())) {
      log(who, "no_match", "Blocked: user opted out (STOP). No automated message sent.");
      notify(`${who} opted out — no message sent.`);
      setSimText("");
      return;
    }
    // safety: basic pacing / rate limit (demo models safe pacing; Meta enforces real limits)
    // eslint-disable-next-line react-hooks/purity -- event handler, not render
    const now = Date.now();
    recentSendsRef.current = recentSendsRef.current.filter((t) => now - t < 60_000);
    if (recentSendsRef.current.length >= 20) {
      log(who, "no_match", "Rate limit guard: paused to keep pacing safe (max 20/min demo)." );
      notify("Safety pause: rate limit reached (20/min demo). Try again shortly.");
      return;
    }
    const match = items.find((i) => i.active && (i.keyword === "(any)" || text.toLowerCase().includes(i.keyword.toLowerCase())));
    log(who, "trigger_received", `Comment/reply: "${text}"`);
    if (!match) {
      log(who, "no_match", `No active automation matched "${text}"`);
      notify("No active automation matched that keyword.");
      setSimText("");
      return;
    }
    // dedupe: same person + same automation (persists even if thread is replaced)
    const dedupeKey = `${who.toLowerCase()}::${match.id}`;
    if (sentKeysRef.current.has(dedupeKey)) {
      log(who, "duplicate_blocked", `Duplicate trigger blocked for “${match.name}” (already replied once)`);
      notify(`Duplicate blocked — ${who} already got this DM.`);
      setSimText("");
      const existing = threads.find((t) => t.who.toLowerCase() === who.toLowerCase());
      if (existing) setActiveThread(existing.who);
      return;
    }
    sentKeysRef.current.add(dedupeKey);
    // eslint-disable-next-line react-hooks/purity -- event handler, not render
    recentSendsRef.current.push(Date.now());
    linkingRef.current.delete(who); // allow link click for this new thread
    const thread: Thread = {
      who, automationId: match.id, automationName: match.name, keyword: match.keyword, link: match.link,
      linkSent: false, followedUp: false,
      messages: [
        { from: "user", text: text, at: nowTime() },
        { from: "bot", text: match.dm, at: nowTime(), button: { label: "Send me the link", action: "send_link" } },
      ],
    };
    setThreads((prev) => [thread, ...prev.filter((t) => t.who.toLowerCase() !== who.toLowerCase())]);
    setActiveThread(who);
    setItems((prev) => prev.map((i) => i.id === match.id ? { ...i, sent: i.sent + 1 } : i));
    log(who, "auto_dm_sent", `Auto DM sent for “${match.name}” (keyword: ${match.keyword})`);
    notify(`Auto-reply sent to ${who} ✓`);
    setSimText("");
  }

  function clickSendLink(who: string) {
    const t = threads.find((x) => x.who === who);
    if (!t || t.linkSent || linkingRef.current.has(who)) return; // dedupe
    linkingRef.current.add(who);
    patchThread(who, { linkSent: true }); // block UI immediately
    log(who, "button_clicked", "User clicked \"Send me the link\"");
    pushMsg(who, { from: "user", text: "Send me the link", at: nowTime() });
    setTimeout(() => {
      pushMsg(who, { from: "bot", text: `Hey! 👋 Here's your link:\n${t.link}\n\nEnjoy! 🎬`, at: nowTime() });
      setItems((prev) => prev.map((i) => i.id === t.automationId ? { ...i, clicks: i.clicks + 1 } : i));
      log(who, "link_delivered", `Link delivered: ${t.link}`);
      linkingRef.current.delete(who);
      scheduleFollowup(who, t.automationId);
    }, 600);
  }

  function sendUserReply() {
    const who = activeThread;
    const text = replyText.trim();
    if (!who || !text) return;
    pushMsg(who, { from: "user", text, at: nowTime() });
    const lower = text.toLowerCase();
    if (["stop","unsubscribe","cancel","no"].includes(lower)) {
      optedOutRef.current.add(who.toLowerCase());
      log(who, "user_replied", `User opted out ("${text}") — automation stopped for this user.`);
      pushMsg(who, { from: "bot", text: "You're unsubscribed. You won't get more automated messages. Reply anytime if you need help.", at: nowTime() });
      notify(`${who} opted out — follow-ups stopped.`);
    } else {
      log(who, "user_replied", `User replied: "${text}"`);
    }
    setReplyText("");
  }

  function toggle(id: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, active: !i.active } : i)));
  }
  function create() {
    if (!form.name.trim() || !form.dm.trim() || !form.link.trim()) { notify("Add a name, DM message, and link."); return; }
    const a: Automation = { id: uid(), name: form.name.trim(), trigger: form.trigger, keyword: form.keyword.trim() || "(any)", dm: form.dm.trim(), link: form.link.trim(), sent: 0, clicks: 0, active: true };
    setItems((p) => [a, ...p]);
    setForm({ name: "", trigger: "Post comment", keyword: "", dm: "", link: "" });
    setOpen(false);
    setTab("automations");
    notify("Automation created — it’s live (demo).");
  }

  useEffect(() => () => { Object.values(timers.current).forEach(clearTimeout); }, []);

  const nav = [
    { id: "overview" as const, label: "Overview", icon: "◔" },
    { id: "automations" as const, label: "Automations", icon: "⚡" },
    { id: "tracking" as const, label: "Tracking", icon: "◷" },
    { id: "leads" as const, label: "Leads", icon: "✦" },
    { id: "safety" as const, label: "Safety", icon: "🛡" },
  ];
  const currentThread = threads.find((t) => t.who === activeThread) || threads[0] || null;
  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#161614] flex">
      <aside className="hidden lg:flex w-[260px] shrink-0 border-r border-black/10 bg-[#FCFCFA] flex-col p-5 sticky top-0 h-screen">
        <Logo />
        <p className="mt-8 text-[11px] font-bold tracking-widest text-[#6B6B66] uppercase mb-3">Workspace</p>
        <nav className="space-y-1">
          {nav.map((n) => (
            <button key={n.id} onClick={() => setTab(n.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm transition ${tab === n.id ? "bg-[#161614] text-white font-semibold" : "text-[#6B6B66] hover:bg-black/[0.04] hover:text-[#161614]"}`}>
              <span className="w-5 text-center opacity-80">{n.icon}</span>{n.label}
              {n.id === "tracking" && <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-[#F4FAE3] text-[#7A9A1E] font-bold">{events.length}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="p-4 rounded-2xl bg-white border border-black/10 mb-3">
            <p className="text-[11px] font-bold tracking-widest text-[#6B6B66] uppercase">Instagram account</p>
            {igHandle ? (
              <>
                <p className="mt-2 text-sm font-semibold">{igHandle}</p>
                <p className="text-[11px] text-[#5E7A18] mt-1">● Connected</p>
                <button onClick={disconnectIg} className="mt-3 text-[11px] text-[#6B6B66] underline">Disconnect</button>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-[#6B6B66]">No account connected</p>
                <button onClick={() => setShowConnect(true)} className="mt-3 text-xs font-semibold text-[#7A9A1E] underline">Connect account</button>
              </>
            )}
          </div>
          <div className="p-4 rounded-2xl bg-[#F4FAE3] border border-[#EEF7D6]">
            <p className="text-xs font-semibold">Demo mode</p>
            <p className="text-[11px] text-[#6B6B66] mt-1 leading-relaxed">Mock data. No Instagram connected. Auto-reply + follow-up + tracking are simulated.</p>
          </div>
          <Link href="/" className="mt-4 block text-sm text-[#6B6B66] hover:text-[#161614] px-2">← Back to website</Link>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="sticky top-0 z-20 bg-[#FAFAF7]/90 backdrop-blur border-b border-black/10 px-5 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="lg:hidden"><Logo /></div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold capitalize">{tab}</p>
              <p className="text-[11px] text-[#6B6B66]">{igHandle || "No account connected"} · Instagram</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-2 text-xs font-semibold text-[#5E7A18] bg-[#EEF7D6] px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5E7A18]" />Auto-reply ON
            </span>
            <button onClick={() => setShowConnect(true)} className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white text-[#161614] text-sm font-semibold px-4 py-2.5 hover:bg-[#F5F5F2] transition">
              {igHandle ? igHandle : "Connect Instagram"}
            </button>
            <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-[#B8DC52] text-[#111] text-sm font-semibold px-4 py-2.5 hover:brightness-95 transition shadow-[0_6px_18px_rgba(0,184,107,0.25)]">
              + New automation
            </button>
          </div>
        </div>

        <div className="lg:hidden px-5 pt-4 flex gap-2 flex-wrap">
          {nav.map((n) => (
            <button key={n.id} onClick={() => setTab(n.id)} className={`px-3 py-2 rounded-full text-xs font-semibold ${tab === n.id ? "bg-[#161614] text-white" : "bg-white border border-black/10 text-[#6B6B66]"}`}>{n.label}</button>
          ))}
        </div>

        <main className="px-5 md:px-8 py-8 max-w-7xl">
          <div className="grid grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
            {[
              { label: "DMs sent", value: stats.sent.toLocaleString(), delta: "+18% this week" },
              { label: "Link clicks", value: stats.clicks.toLocaleString(), delta: "+24% this week" },
              { label: "Leads captured", value: stats.leads.toLocaleString(), delta: "+11% this week" },
              { label: "Follow-ups sent", value: String(stats.followups), delta: "auto, once per user" },
              { label: "Active automations", value: String(stats.active), delta: `${items.length} total` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-black/10 bg-white p-5">
                <p className="text-xs text-[#6B6B66] font-medium">{s.label}</p>
                <p className="text-3xl font-bold mt-2 tracking-tight">{s.value}</p>
                <p className="text-[11px] text-[#5E7A18] font-semibold mt-1.5">{s.delta}</p>
              </div>
            ))}
          </div>

          {tab === "overview" && (
            <div className="grid xl:grid-cols-[1.1fr_0.9fr] gap-6">
              <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-black/10 bg-[#FCFCFA] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">DM inbox simulator (auto-reply)</p>
                    <p className="text-xs text-[#6B6B66] mt-0.5">Simulate a comment → Zelo auto-replies, delivers link, follows up once. No duplicates.</p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#5E7A18] bg-[#EEF7D6] px-2.5 py-1 rounded-full">Live demo</span>
                </div>
                <div className="p-4 border-b border-black/10 bg-[#FFF9F8]">
                  <p className="text-[11px] font-bold tracking-widest text-[#6B6B66] uppercase mb-3">Simulate incoming comment</p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input value={simHandle} onChange={(e) => setSimHandle(e.target.value)} placeholder="@handle" className="sm:w-36 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20" />
                    <input value={simText} onChange={(e) => setSimText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") simulate(); }} placeholder='e.g. "GUIDE"' className="flex-1 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20" />
                    <button onClick={simulate} className="rounded-xl bg-[#B8DC52] text-[#111] text-sm font-semibold px-4 py-2.5 hover:brightness-95 transition">Trigger auto-reply</button>
                  </div>
                  <p className="mt-2 text-[11px] text-[#6B6B66]">Try: <button onClick={() => setSimText("GUIDE")} className="font-mono underline">GUIDE</button> · <button onClick={() => setSimText("PRICE")} className="font-mono underline">PRICE</button> · <button onClick={() => setSimText("HELLO")} className="font-mono underline">HELLO</button> (no match). Duplicates are blocked automatically.</p>
                </div>

                <div className="grid md:grid-cols-[200px_1fr] min-h-[420px]">
                  <div className="border-r border-black/10 bg-[#FCFCFA]">
                    <p className="px-4 py-3 text-[11px] font-bold tracking-widest text-[#6B6B66] uppercase border-b border-black/10">Threads</p>
                    {threads.length === 0 && <p className="p-4 text-xs text-[#6B6B66]">No conversations yet. Trigger one above.</p>}
                    {threads.map((t) => (
                      <button key={t.who} onClick={() => setActiveThread(t.who)} className={`w-full text-left px-4 py-3 border-b border-black/[0.06] hover:bg-black/[0.02] ${currentThread?.who === t.who ? "bg-[#F4FAE3]" : ""}`}>
                        <p className="text-sm font-medium truncate">{t.who}</p>
                        <p className="text-[11px] text-[#6B6B66] truncate mt-0.5">{t.automationName}</p>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col">
                    {!currentThread ? (
                      <div className="flex-1 flex items-center justify-center p-8 text-center">
                        <div>
                          <p className="text-3xl mb-3">💬</p>
                          <p className="font-semibold">No conversation selected</p>
                          <p className="text-sm text-[#6B6B66] mt-1">Simulate a comment to see the auto-reply flow.</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="px-4 py-3 border-b border-black/10 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">{currentThread.who}</p>
                            <p className="text-[11px] text-[#6B6B66]">{currentThread.automationName} · keyword {currentThread.keyword}</p>
                          </div>
                          <span className="text-[10px] font-semibold text-[#5E7A18] bg-[#EEF7D6] px-2 py-1 rounded-full">auto-reply on</span>
                        </div>
                        <div className="flex-1 p-4 space-y-3 overflow-auto max-h-[360px] bg-[#FAFAF8]">
                          {currentThread.messages.map((m, i) => (
                            <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${m.from === "user" ? "bg-[#161614] text-white rounded-br-md" : "bg-white border border-black/10 text-[#161614] rounded-bl-md"}`}>
                                {m.text}
                                {m.button && !currentThread.linkSent && (
                                  <button onClick={() => clickSendLink(currentThread.who)} className="mt-3 w-full rounded-xl bg-[#B8DC52] text-[#111] font-semibold py-2.5 px-4 text-sm hover:brightness-95 transition">
                                    {m.button.label}
                                  </button>
                                )}
                                {m.button && currentThread.linkSent && (
                                  <div className="mt-3 w-full rounded-xl bg-[#EEF7D6] text-[#5E7A18] font-semibold py-2.5 px-4 text-sm text-center">✓ Link sent</div>
                                )}
                                <p className={`text-[10px] mt-2 ${m.from === "user" ? "text-white/60" : "text-[#6B6B66]"}`}>{m.at}</p>
                              </div>
                            </div>
                          ))}
                          {currentThread.linkSent && !currentThread.followedUp && <p className="text-center text-[11px] text-[#6B6B66]">Follow-up “Did you check it out?” sends automatically in a few seconds…</p>}
                        </div>
                        <div className="p-3 border-t border-black/10 flex gap-2">
                          <input value={replyText} onChange={(e) => setReplyText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendUserReply(); }} placeholder="Reply as the user..." className="flex-1 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none" />
                          <button onClick={sendUserReply} className="rounded-xl bg-[#161614] text-white text-sm font-semibold px-4 py-2.5">Send</button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-black/10 bg-[#FCFCFA] flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Tracking log (everything)</p>
                    <p className="text-xs text-[#6B6B66] mt-0.5">Every trigger, DM, click, follow-up, duplicate & reply.</p>
                  </div>
                  <span className="text-[11px] text-[#6B6B66]">{events.length} events</span>
                </div>
                <div className="divide-y divide-black/[0.07] max-h-[560px] overflow-auto">
                  {events.map((ev) => (
                    <div key={ev.id} className="px-5 py-3.5 flex items-start gap-3">
                      <span className={`mt-0.5 shrink-0 text-[10px] font-bold px-2 py-1 rounded-full ${eventColor[ev.type]}`}>{eventLabel[ev.type]}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm"><span className="font-medium">{ev.who}</span> <span className="text-[#6B6B66]">· {ev.detail}</span></p>
                      </div>
                      <span className="text-[11px] text-[#6B6B66] shrink-0">{ev.at}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {tab === "automations" && (
            <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between gap-4 bg-[#FCFCFA]">
                <div>
                  <p className="text-sm font-semibold">All automations</p>
                  <p className="text-xs text-[#6B6B66] mt-0.5">Each automation auto-replies once per user, sends the link, then follows up once.</p>
                </div>
                <button onClick={() => setOpen(true)} className="text-xs font-semibold text-[#7A9A1E] hover:underline">+ New automation</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[860px]">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-[#6B6B66] border-b border-black/10">
                      <th className="px-5 py-3 font-semibold">Automation</th>
                      <th className="px-5 py-3 font-semibold">Trigger</th>
                      <th className="px-5 py-3 font-semibold">Keyword</th>
                      <th className="px-5 py-3 font-semibold">Sent</th>
                      <th className="px-5 py-3 font-semibold">Clicks</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.07]">
                    {items.map((a) => (
                      <tr key={a.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-4">
                          <p className="font-medium">{a.name}</p>
                          <p className="text-xs text-[#6B6B66] mt-0.5 truncate max-w-[300px]">{a.link}</p>
                        </td>
                        <td className="px-5 py-4 text-[#6B6B66]">{a.trigger}</td>
                        <td className="px-5 py-4"><span className="font-mono text-[11px] bg-[#F5F5F2] px-2 py-1 rounded-md">{a.keyword}</span></td>
                        <td className="px-5 py-4 font-medium">{a.sent.toLocaleString()}</td>
                        <td className="px-5 py-4 font-medium">{a.clicks.toLocaleString()}</td>
                        <td className="px-5 py-4">
                          <button onClick={() => toggle(a.id)} className={`inline-flex items-center gap-2 text-[11px] font-semibold px-2.5 py-1 rounded-full ${a.active ? "text-[#5E7A18] bg-[#EEF7D6]" : "text-[#6B6B66] bg-[#F0F0EE]"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${a.active ? "bg-[#5E7A18]" : "bg-[#A8A8A3]"}`} />
                            {a.active ? "Live" : "Paused"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "tracking" && (
            <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-black/10 bg-[#FCFCFA] flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Event tracking</p>
                  <p className="text-xs text-[#6B6B66] mt-0.5">Everything is tracked: triggers, DMs, duplicates, clicks, link delivery, follow-ups, replies.</p>
                </div>
                <span className="text-xs font-semibold text-[#6B6B66]">{events.length} events</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[760px]">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-[#6B6B66] border-b border-black/10">
                      <th className="px-5 py-3 font-semibold">Time</th>
                      <th className="px-5 py-3 font-semibold">User</th>
                      <th className="px-5 py-3 font-semibold">Event</th>
                      <th className="px-5 py-3 font-semibold">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.07]">
                    {events.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-3 text-[#6B6B66] whitespace-nowrap">{ev.at}</td>
                        <td className="px-5 py-3 font-medium">{ev.who}</td>
                        <td className="px-5 py-3"><span className={`text-[10px] font-bold px-2 py-1 rounded-full ${eventColor[ev.type]}`}>{eventLabel[ev.type]}</span></td>
                        <td className="px-5 py-3 text-[#6B6B66]">{ev.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "leads" && (
            <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-black/10 bg-[#FCFCFA]">
                <p className="text-sm font-semibold">Captured leads</p>
                <p className="text-xs text-[#6B6B66] mt-0.5">People who received a link or replied (from tracked events).</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-[#6B6B66] border-b border-black/10">
                      <th className="px-5 py-3 font-semibold">Handle</th>
                      <th className="px-5 py-3 font-semibold">Last event</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.07]">
                    {events.filter((e) => ["link_delivered","user_replied","followup_sent","auto_dm_sent"].includes(e.type)).slice(0, 12).map((r) => (
                      <tr key={r.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-4 font-medium">{r.who}</td>
                        <td className="px-5 py-4 text-[#6B6B66]">{r.detail}</td>
                        <td className="px-5 py-4"><span className={`text-[10px] font-bold px-2 py-1 rounded-full ${eventColor[r.type]}`}>{eventLabel[r.type]}</span></td>
                        <td className="px-5 py-4 text-[#6B6B66]">{r.at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {tab === "safety" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-black/10 bg-white p-6 md:p-8">
                <p className="text-sm font-bold text-[#7A9A1E] mb-2">Account safety & compliance</p>
                <h2 className="text-2xl font-extrabold tracking-tight">Built to follow Meta/Instagram-safe rules</h2>
                <p className="mt-3 text-sm text-[#555] max-w-3xl">This demo follows the same safety patterns used by official-tools (like ManyChat): official-API mindset, user-initiated triggers, 24-hour window, one reply per comment, safe pacing, and easy opt-out. <strong>No tool can guarantee zero bans</strong> — but following these rules greatly reduces risk.</p>
                <div className="mt-6 grid md:grid-cols-2 gap-4">
                  {[
                    { t: "Official API only (no password)", d: "Never ask for Instagram passwords. Real connections must use Meta OAuth / official Graph API permissions." , ok: true},
                    { t: "1 private reply per comment", d: "Comment triggers send one DM reply per commenter (Meta rule). Duplicates are blocked automatically.", ok: true},
                    { t: "24-hour messaging window", d: "Auto replies/follow-ups stay inside the user-initiated 24-hour window. No unsolicited blasts outside the window.", ok: true},
                    { t: "Safe pacing / rate limits", d: "Demo enforces a 20 msgs/min guard. Real systems must respect Meta rate limits and avoid spikes.", ok: true},
                    { t: "Opt-out honored (STOP)", d: "If a user replies STOP/UNSUBSCRIBE/CANCEL, automation stops and no follow-ups are sent.", ok: true},
                    { t: "No spam / value-first", d: "First message asks user to confirm (button) before sending the link. Send only relevant, requested content.", ok: true},
                  ].map((r) => (
                    <div key={r.t} className="rounded-2xl border border-black/10 bg-[#FAFAFA] p-5">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 w-6 h-6 rounded-full bg-[#F4FAE3] text-[#5E7A18] flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                        <div>
                          <p className="font-semibold text-sm">{r.t}</p>
                          <p className="text-xs text-[#666] mt-1 leading-relaxed">{r.d}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5 text-sm text-[#7A5B00]">
                <p className="font-semibold">Important</p>
                <p className="mt-1 leading-relaxed">This localhost app is a <strong>demo</strong> and does not send real Instagram DMs. For real use: connect via official Meta login, get required permissions/app review, keep messages user-requested, honor opt-outs, and follow Meta’s latest Platform/Instagram messaging policies. Automation is allowed when compliant — spam/abuse is not.</p>
              </div>
            </div>
          )}

        </main>
      </div>

      {showConnect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#161614]/40 backdrop-blur-[2px]" onClick={() => setShowConnect(false)} />
          <div className="relative w-full max-w-md rounded-3xl bg-white border border-black/10 shadow-[0_24px_80px_rgba(22,22,20,0.22)] p-6 md:p-7">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-[#7A9A1E] uppercase mb-2">Instagram</p>
                <h2 className="text-xl font-bold tracking-tight">{igHandle ? "Manage Instagram account" : "Connect your Instagram"}</h2>
                <p className="text-sm text-[#6B6B66] mt-1">Add your Instagram handle so Zelo knows which account to automate.</p>
              </div>
              <button onClick={() => setShowConnect(false)} className="w-9 h-9 rounded-full border border-black/10 text-[#6B6B66] hover:bg-[#F5F5F2]">×</button>
            </div>
            {igHandle && (
              <div className="mb-5 rounded-2xl bg-[#F7F7F4] border border-black/10 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">{igHandle}</p>
                  <p className="text-[11px] text-[#5E7A18] mt-0.5">● Connected (demo)</p>
                </div>
                <button onClick={disconnectIg} className="text-xs font-semibold text-[#6B6B66] underline">Disconnect</button>
              </div>
            )}
            <label className="block">
              <span className="text-sm font-medium">{igHandle ? "Switch to another account" : "Instagram username"}</span>
              <div className="mt-1.5 flex items-center rounded-xl border border-black/10 bg-[#FAFAF7] overflow-hidden focus-within:ring-2 focus-within:ring-[#B8DC52]/20 focus-within:border-[#B8DC52]">
                <span className="pl-4 text-sm text-[#6B6B66]">@</span>
                <input value={igInput} onChange={(e) => setIgInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") connectIg(); }} placeholder="yourusername" className="w-full bg-transparent px-2 py-3 text-sm outline-none" />
              </div>
            </label>
            <p className="mt-3 text-[11px] text-[#6B6B66]">Demo mode: this saves your handle locally on this device. Real Instagram login would use Meta OAuth.</p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button onClick={() => setShowConnect(false)} className="px-4 py-2.5 rounded-full text-sm font-semibold text-[#6B6B66] hover:bg-[#F5F5F2]">{igHandle ? "Cancel" : "Skip for now"}</button>
              <button onClick={connectIg} className="px-5 py-2.5 rounded-full bg-[#B8DC52] text-[#111] text-sm font-semibold hover:brightness-95">Connect account</button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#161614]/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-lg rounded-3xl bg-white border border-black/10 shadow-[0_24px_80px_rgba(22,22,20,0.22)] p-6 md:p-7">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">New automation</h2>
                <p className="text-sm text-[#6B6B66] mt-1">Auto-reply once per user, deliver link on click, follow up once.</p>
              </div>
              <button onClick={() => setOpen(false)} className="w-9 h-9 rounded-full border border-black/10 text-[#6B6B66] hover:bg-[#F5F5F2]">×</button>
            </div>
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium">Automation name</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Free guide delivery" className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#FAFAF7] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20 focus:border-[#B8DC52]" />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-sm font-medium">Trigger</span>
                  <select value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value as Trigger })} className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#FAFAF7] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20">
                    {(["Post comment", "Reel comment", "Story reply", "Story mention", "Inbox keyword"] as Trigger[]).map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Keyword</span>
                  <input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} placeholder="e.g. GUIDE" className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#FAFAF7] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20" />
                </label>
              </div>
              <label className="block">
                <span className="text-sm font-medium">First DM message</span>
                <textarea value={form.dm} onChange={(e) => setForm({ ...form, dm: e.target.value })} placeholder={"Hey there! I'm so happy you're here 😊\n\nClick below and I'll send you the link in just a sec ✨"} rows={3} className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#FAFAF7] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20 resize-none" />
              </label>
              <label className="block">
                <span className="text-sm font-medium">Link to deliver</span>
                <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#FAFAF7] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#B8DC52]/20" />
              </label>
              <div className="flex items-center justify-between gap-4 pt-2">
                <p className="text-[11px] text-[#6B6B66]">Demo only — nothing is sent to Instagram.</p>
                <div className="flex gap-3">
                  <button onClick={() => setOpen(false)} className="px-4 py-2.5 rounded-full text-sm font-semibold text-[#6B6B66] hover:bg-[#F5F5F2]">Cancel</button>
                  <button onClick={create} className="px-5 py-2.5 rounded-full bg-[#B8DC52] text-[#111] text-sm font-semibold hover:brightness-95">Create automation</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#161614] text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

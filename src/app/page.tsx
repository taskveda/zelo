import Link from "next/link";

function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 font-extrabold tracking-tight ${light ? "text-white" : "text-[#111]"}`}>
      <img src="/zelo-logo.png" alt="Zelo logo" width={32} height={32} className="rounded-md" />
      <span className="text-[1.3rem]">Zelo</span>
    </span>
  );
}

const channels = [
  { name: "Instagram", desc: "Auto-reply to comments, stories & DMs instantly.", live: true, color: "#F7F0FF", icon: "◎" },
  { name: "WhatsApp", desc: "Turn chats into conversions (coming soon).", live: false, color: "#ECFAF2", icon: "◍" },
  { name: "TikTok", desc: "Turn viral moments into conversations (coming soon).", live: false, color: "#F5F5F5", icon: "♪" },
  { name: "Messenger", desc: "Never miss a message again (coming soon).", live: false, color: "#EEF4FF", icon: "◆" },
];

const before = ["Copy-pasting the same reply 100 times.", "Losing hot leads in endless DMs.", "Missed sales while you sleep.", "No idea who clicked, replied, or bought."];
const after = ["Auto-replies handle DMs instantly, 24/7.", "Every lead tracked in one place.", "Follow-ups sent automatically (once).", "Every comment becomes a chance to convert."];

export default function Home() {
  return (
    <div className="bg-white text-[#111] overflow-x-hidden">
      <main>
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 h-[72px] flex items-center justify-between">
          <Link href="/"><Logo /></Link>
          <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#444]">
            <a href="#features" className="hover:text-[#111]">Features</a>
            <a href="#how" className="hover:text-[#111]">How it works</a>
            <a href="#pricing" className="hover:text-[#111]">Pricing</a>
            <a href="#faq" className="hover:text-[#111]">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/app" className="hidden sm:inline-flex text-[15px] font-semibold px-4 py-2 text-[#111] hover:text-[#7A9A1E]">Log in</Link>
            <Link href="/app" className="inline-flex items-center rounded-full bg-[#B8DC52] text-[#111] text-[15px] font-bold px-6 py-3 hover:bg-[#9FC43A] transition">
              Get started
            </Link>
            <details className="md:hidden relative">
              <summary className="list-none cursor-pointer w-10 h-10 rounded-full border border-black/10 flex items-center justify-center text-[#111]" aria-label="Open menu">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </summary>
              <div className="absolute right-0 top-12 w-56 rounded-2xl border border-black/10 bg-white shadow-lg p-3 flex flex-col text-sm font-medium">
                <a href="#features" className="px-3 py-2 rounded-lg hover:bg-[#F7F7F7]">Features</a>
                <a href="#how" className="px-3 py-2 rounded-lg hover:bg-[#F7F7F7]">How it works</a>
                <a href="#pricing" className="px-3 py-2 rounded-lg hover:bg-[#F7F7F7]">Pricing</a>
                <a href="#faq" className="px-3 py-2 rounded-lg hover:bg-[#F7F7F7]">FAQ</a>
                <Link href="/app" className="px-3 py-2 rounded-lg hover:bg-[#F7F7F7]">Log in</Link>
              </div>
            </details>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 pt-16 md:pt-24 pb-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="max-w-2xl">
              <p className="fade-up inline-flex items-center gap-2 rounded-full bg-[#F3F3F3] px-4 py-2 text-sm font-semibold text-[#333] mb-8">
                <span className="w-2 h-2 rounded-full bg-[#B8DC52]" /> #1 comment-to-DM automation
              </p>
              <h1 className="fade-up-d1 text-[clamp(3rem,7vw,5.6rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
                Social smarter,
                <br />
                <span className="text-[#B8DC52]">not harder.</span>
              </h1>
              <p className="fade-up-d2 mt-7 text-xl text-[#555] leading-relaxed max-w-xl">
                Sell more, engage better, and grow your audience with powerful automations for Instagram. Auto-reply to comments, send links, and follow up — 24/7.
              </p>
              <div className="fade-up-d3 mt-10 flex flex-col sm:flex-row gap-4">
                <Link href="/app" className="inline-flex items-center justify-center rounded-full bg-[#B8DC52] text-[#111] text-base font-bold px-8 py-4 hover:bg-[#9FC43A] transition shadow-[0_8px_24px_rgba(0,184,107,0.25)]">
                  Get started for free
                </Link>
                <a href="#how" className="inline-flex items-center justify-center rounded-full border border-black/15 bg-white text-[#111] text-base font-bold px-8 py-4 hover:bg-[#F7F7F7] transition">
                  See how it works
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#666]">
                <span className="flex items-center gap-2"><span className="text-[#7A9A1E] font-bold">✓</span> Free forever plan</span>
                <span className="flex items-center gap-2"><span className="text-[#7A9A1E] font-bold">✓</span> No credit card</span>
                <span className="flex items-center gap-2"><span className="text-[#7A9A1E] font-bold">✓</span> Setup in 2 minutes</span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative">
              <div className="rounded-[2rem] bg-[#F6F8F7] border border-black/10 p-5 md:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F9CE34] via-[#EE2A7B] to-[#6228D7] p-[2px]"><div className="w-full h-full rounded-full bg-white flex items-center justify-center text-xs font-bold">IG</div></div>
                    <div>
                      <p className="text-sm font-bold">@yourbrand</p>
                      <p className="text-[11px] text-[#666]">Instagram automation · Live</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#5E7A18] bg-[#F4FAE3] px-3 py-1.5 rounded-full">● Auto-reply ON</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-start">
                    <div className="max-w-[82%] bg-white border border-black/10 rounded-2xl rounded-bl-md px-4 py-3 text-sm">
                      <p className="text-[11px] text-[#888] mb-1">@sana.creates commented</p>
                      GUIDE 🙌
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="max-w-[85%] bg-[#B8DC52] text-[#111] rounded-2xl rounded-br-md px-4 py-3 text-sm leading-relaxed">
                      Hey there! I&apos;m so happy you&apos;re here 😊
                      <p className="mt-2">Click below and I&apos;ll send you the link in just a sec ✨</p>
                      <div className="mt-3 bg-white text-[#111] rounded-xl px-4 py-2.5 font-bold text-center text-sm">Send me the link</div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="max-w-[85%] bg-[#B8DC52] text-[#111] rounded-2xl rounded-br-md px-4 py-3 text-sm leading-relaxed">
                      Hey! 👋 Here&apos;s your link:
                      <p className="mt-1 underline">zelo.app/g/free-guide</p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="max-w-[85%] bg-[#B8DC52] text-[#111] rounded-2xl rounded-br-md px-4 py-3 text-sm">
                      Did you check it out? 😊
                      <p className="text-[10px] text-white/70 mt-2">auto follow-up · sent once</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -left-4 bottom-10 bg-white border border-black/10 rounded-2xl shadow-lg px-4 py-3 hidden sm:flex items-center gap-3 floaty">
                <div className="w-10 h-10 rounded-xl bg-[#F4FAE3] flex items-center justify-center text-[#7A9A1E] font-bold">↗</div>
                <div><p className="text-xs text-[#666]">Link clicks today</p><p className="font-extrabold">+128</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="border-y border-black/10 bg-[#FAFAFA]">
        <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { k: "2M+", v: "DMs automated / month" },
            { k: "48%", v: "Avg. link click rate" },
            { k: "2 min", v: "To set up your first flow" },
            { k: "24/7", v: "Replies, even while you sleep" },
          ].map((s) => (
            <div key={s.v}>
              <p className="text-4xl md:text-5xl font-extrabold tracking-tight">{s.k}</p>
              <p className="text-sm text-[#666] mt-2">{s.v}</p>
            </div>
          ))}
        </div>
      </section>
      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 md:py-28">
        <div className="max-w-3xl">
          <p className="text-sm font-bold text-[#7A9A1E] mb-4 tracking-wide uppercase">Features</p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98]">
            Turn comments into <br />conversations that sell.
          </h2>
          <p className="mt-6 text-xl text-[#555] max-w-2xl leading-relaxed">
            &quot;How much is this?&quot; or &quot;Send me the link!&quot; — instant reply. Wallets open, you didn&apos;t even blink.
          </p>
        </div>

        <div className="mt-16 grid md:grid-cols-2 gap-6">
          {[
            { title: "Auto-reply to every comment & DM", desc: "Respond instantly to comments, story replies, and mentions. Set a keyword or reply to all — your choice.", icon: "💬" },
            { title: "Send the link automatically", desc: "No more copy-paste. Zelo delivers the right link to the right person the moment they ask.", icon: "🔗" },
            { title: "Follow up (once, not twice)", desc: "Automatically check in with a “Did you check it out?” follow-up — sent only once, never spammy.", icon: "↩" },
            { title: "Track everything", desc: "Every trigger, DM, click, duplicate, and reply is logged. You always know what happened.", icon: "📊" },
          ].map((f) => (
            <div key={f.title} className="rounded-[1.75rem] border border-black/10 bg-[#FAFAFA] p-8 hover:bg-white hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)] transition-all">
              <div className="w-14 h-14 rounded-2xl bg-white border border-black/10 flex items-center justify-center text-2xl">{f.icon}</div>
              <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{f.title}</h3>
              <p className="mt-3 text-[#555] leading-relaxed text-[17px]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BEFORE / AFTER */}
      <section className="bg-[#F6F8F7] border-y border-black/10 py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-3xl mb-14">
            <p className="text-sm font-bold text-[#7A9A1E] mb-4 tracking-wide uppercase">Before & after</p>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98]">
              Your inbox: a before & after.
            </h2>
            <p className="mt-5 text-xl text-[#555]">More messages, less mess.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-[2rem] bg-white border border-black/10 p-8 md:p-10">
              <p className="inline-flex rounded-full bg-[#F3F3F3] px-4 py-2 text-sm font-bold text-[#555] mb-6">Before Zelo</p>
              <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">All work<br/>and no play.</h3>
              <ul className="mt-8 space-y-4">
                {before.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-[16px] text-[#444]">
                    <span className="mt-0.5 w-6 h-6 rounded-full bg-[#F3F3F3] border border-black/10 flex items-center justify-center text-xs text-[#888] shrink-0">✕</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[2rem] bg-[#111] text-white p-8 md:p-10">
              <p className="inline-flex rounded-full bg-[#B8DC52] px-4 py-2 text-sm font-bold text-white mb-6">After Zelo</p>
              <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">Less grind and<br/><span className="text-[#D7EE8A]">more pay.</span></h3>
              <ul className="mt-8 space-y-4">
                {after.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-[16px] text-[#E8E8E8]">
                    <span className="mt-0.5 w-6 h-6 rounded-full bg-[#B8DC52] flex items-center justify-center text-xs text-white shrink-0">✓</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <Link href="/app" className="mt-10 inline-flex items-center justify-center rounded-full bg-[#B8DC52] text-[#111] font-bold px-7 py-3.5 hover:bg-[#9FC43A] transition">
                Get started for free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CHANNELS */}
      <section className="mx-auto max-w-7xl px-6 py-24 md:py-28">
        <div className="max-w-3xl mb-14">
          <p className="text-sm font-bold text-[#7A9A1E] mb-4 tracking-wide uppercase">Channels</p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98]">Everywhere your audience is.</h2>
          <p className="mt-5 text-xl text-[#555]">Start with Instagram. Expand when you&apos;re ready.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {channels.map((c) => (
            <div key={c.name} className="rounded-[1.75rem] border border-black/10 p-7" style={{ backgroundColor: c.color }}>
              <div className="w-12 h-12 rounded-2xl bg-white border border-black/10 flex items-center justify-center text-xl font-bold">{c.icon}</div>
              <div className="mt-8 flex items-center gap-2">
                <h3 className="text-2xl font-extrabold tracking-tight">{c.name}</h3>
                {c.live ? <span className="text-[10px] font-bold bg-[#B8DC52] text-[#111] px-2 py-1 rounded-full">LIVE</span> : <span className="text-[10px] font-bold bg-black/10 text-[#555] px-2 py-1 rounded-full">SOON</span>}
              </div>
              <p className="mt-3 text-[#555] leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>
      {/* HOW IT WORKS */}
      <section id="how" className="bg-[#111] text-white py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-3xl mb-16">
            <p className="text-sm font-bold text-[#D7EE8A] mb-4 tracking-wide uppercase">How it works</p>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98]">
              Get up and running in <span className="text-[#D7EE8A]">3 simple steps.</span>
            </h2>
            <p className="mt-5 text-xl text-[#B8B8B8]">No degree in computer science required.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "Step 1", title: "Connect your account", desc: "Add your Instagram handle and you’re in. Takes 30 seconds." },
              { n: "Step 2", title: "Set your trigger & DM", desc: "Pick a keyword like “GUIDE” and write the DM. Add the link you want to deliver." },
              { n: "Step 3", title: "Let auto-reply work", desc: "Zelo replies instantly, sends the link, follows up once, and tracks everything." },
            ].map((s) => (
              <div key={s.n} className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-8">
                <p className="text-[#D7EE8A] font-bold">{s.n}</p>
                <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{s.title}</h3>
                <p className="mt-3 text-[#BDBDBD] leading-relaxed text-[17px]">{s.desc}</p>
              </div>
            ))}
          </div>
          <Link href="/app" className="mt-12 inline-flex items-center justify-center rounded-full bg-[#B8DC52] text-[#111] font-bold px-8 py-4 hover:bg-[#9FC43A] transition">
            Get started for free
          </Link>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-24 md:py-28">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-sm font-bold text-[#7A9A1E] mb-4 tracking-wide uppercase">Pricing</p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98]">Free for now.</h2>
          <p className="mt-5 text-xl text-[#555]">Everything is free while we’re in early access. No credit card. No hidden fees.</p>
        </div>
        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {[
            { name: "Free", price: "$0", period: "for now", desc: "Everything you need to get started.", featured: true, items: ["1 Instagram account", "Auto-replies (comments/DM triggers)", "Send link after click", "One-time follow-up", "Full event tracking", "Safety guardrails"] },
            { name: "Pro", price: "$0", period: "early access", desc: "Pro features unlocked for free right now.", featured: false, items: ["More automations", "Keywords + flows", "Lead tracking", "Priority updates", "All current features included"] },
            { name: "Studio", price: "$0", period: "early access", desc: "For teams/agencies — free while in early access.", featured: false, items: ["Multi-account support (coming)", "Team workflow (coming)", "Everything included for now", "We’ll announce before any pricing"] },
          ].map((p) => (
            <div key={p.name} className={`rounded-[2rem] p-8 border ${p.featured ? "bg-[#111] text-white border-[#111] shadow-[0_20px_60px_rgba(0,0,0,0.16)] md:-my-3 md:py-11" : "bg-white border-black/10"}`}>
              <div className="flex items-center justify-between">
                <p className="font-bold">{p.name}</p>
                {p.featured && <span className="text-[11px] font-bold bg-[#B8DC52] text-[#111] px-3 py-1 rounded-full">Free now</span>}
              </div>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-5xl font-extrabold tracking-tight">{p.price}</span>
                <span className={`text-sm mb-2 ${p.featured ? "text-[#B8B8B8]" : "text-[#666]"}`}>{p.period}</span>
              </div>
              <p className={`mt-3 ${p.featured ? "text-[#CFCFCF]" : "text-[#666]"}`}>{p.desc}</p>
              <Link href="/app" className={`mt-8 inline-flex w-full items-center justify-center rounded-full px-5 py-4 font-bold transition ${p.featured ? "bg-[#B8DC52] text-[#111] hover:bg-[#9FC43A]" : "bg-[#111] text-white hover:bg-[#333]"}`}>Get started free</Link>
              <ul className="mt-8 space-y-3">
                {p.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <span className={p.featured ? "text-[#D7EE8A]" : "text-[#7A9A1E]"}>✓</span>
                    <span className={p.featured ? "text-[#E6E6E6]" : "text-[#333]"}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-[#FAFAFA] border-y border-black/10 py-24 md:py-28">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center mb-12">
            <p className="text-sm font-bold text-[#7A9A1E] mb-4 tracking-wide uppercase">FAQ</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-[-0.04em]">Questions? We&apos;ve got answers.</h2>
          </div>
          <div className="space-y-4">
            {[
              { q: "Does Zelo really auto-reply?", a: "Yes. In this demo it auto-replies in the inbox simulator: trigger a comment, it sends the DM, waits for the button click to deliver the link, then sends a one-time follow-up. In production this connects via official Meta APIs." },
              { q: "Will it send the same DM twice?", a: "No. Zelo blocks duplicate triggers for the same user + same automation, delivers the link once, and sends the follow-up only once. Every event is tracked." },
              { q: "Will my Instagram account get banned?", a: "No tool can guarantee zero bans. Zelo is designed to follow safe, Meta-compliant patterns: official API/OAuth (never your password), user-initiated comment triggers, 1 private reply per comment, 24-hour window, safe pacing/rate limits, and easy STOP opt-out. This localhost version is a demo and sends no real Instagram DMs." },
              { q: "Can I add my Instagram account?", a: "Yes. Open the dashboard and connect your Instagram handle. In this local demo it saves your handle on your device. Real Instagram connection uses Meta OAuth." },
              { q: "What does it track?", a: "Everything: triggers received, auto DMs sent, duplicates blocked, button clicks, links delivered, follow-ups sent, and user replies — all in the Tracking tab." },
            ].map((f) => (
              <details key={f.q} className="group rounded-2xl border border-black/10 bg-white p-6">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-6 font-bold text-[16px]">
                  <span>{f.q}</span>
                  <span className="shrink-0 w-8 h-8 rounded-full bg-[#F3F3F3] flex items-center justify-center text-[#555] group-open:rotate-45 transition-transform text-xl">+</span>
                </summary>
                <p className="mt-4 text-[#555] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="rounded-[2.5rem] bg-[#B8DC52] text-[#111] px-8 py-16 md:px-16 md:py-20 text-center">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98] max-w-3xl mx-auto">
            Your next comment could be a customer.
          </h2>
          <p className="mt-6 text-xl text-white/85 max-w-2xl mx-auto">Set up auto-replies in 2 minutes. Free forever to start.</p>
          <Link href="/app" className="mt-10 inline-flex items-center justify-center rounded-full bg-white text-[#111] font-bold px-8 py-4 hover:bg-[#F3F3F3] transition">
            Get started for free
          </Link>
        </div>
      </section>
      </main>

      <footer className="border-t border-black/10 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-14 grid md:grid-cols-[1.2fr_1fr_1fr_1fr] gap-10">
          <div>
            <Logo />
            <p className="mt-4 text-sm text-[#666] leading-relaxed max-w-xs">Zelo turns comments into conversations. Auto-reply, deliver links, follow up, track everything.</p>
            <p className="mt-6 text-xs text-[#888]">© 2026 Zelo.</p>
          </div>
          <div>
            <p className="font-bold mb-4">Product</p>
            <ul className="space-y-3 text-sm text-[#666]">
              <li><a href="#features" className="hover:text-[#111]">Features</a></li>
              <li><a href="#pricing" className="hover:text-[#111]">Pricing</a></li>
              <li><Link href="/app" className="hover:text-[#111]">Dashboard demo</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-bold mb-4">Use cases</p>
            <ul className="space-y-3 text-sm text-[#666]">
              <li>Comment to DM</li>
              <li>Story auto-reply</li>
              <li>Lead capture</li>
            </ul>
          </div>
          <div>
            <p className="font-bold mb-4">Get started</p>
            <ul className="space-y-3 text-sm text-[#666]">
              <li><Link href="/app" className="hover:text-[#111]">Open dashboard</Link></li>
              <li><a href="#pricing" className="hover:text-[#111]">Free for now</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

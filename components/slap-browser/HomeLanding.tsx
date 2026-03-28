"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const heroContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.06 },
  },
};

const steps = [
  { n: "01", title: "Enable Microphone", detail: "Grant mic access in your browser — one click, no installs." },
  { n: "02", title: "Make a Sound", detail: "Clap, snap, slap your desk, or shout — the mic picks it all up." },
  { n: "03", title: "Intensity is Measured", detail: "The audio level is analysed in real-time and bucketed into one of 6 tiers." },
  { n: "04", title: "Hear the Reaction", detail: "Each intensity tier plays a different sound — louder input, funnier reaction." },
];

const features = [
  "Mic-based sound spike detection — no motion sensor needed",
  "6 intensity tiers, each mapped to a unique reaction sound",
  "Works in any modern desktop browser — Chrome, Brave, Firefox, Safari",
  "100% client-side — no server, no data sent anywhere",
];

export function HomeLanding() {
  return (
    <div className="relative min-h-screen overflow-x-hidden text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(124,58,237,0.35),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_100%_40%,rgba(59,130,246,0.2),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_0%_80%,rgba(168,85,247,0.18),transparent)]" />

      <header className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <span className="text-sm font-semibold tracking-[0.2em] text-violet-200/90">SLAPBROWSER</span>
          <Link
            href="/try"
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur-md transition hover:border-violet-400/40 hover:bg-violet-500/10"
          >
            Open demo
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-20 px-5 pb-24 pt-12 md:gap-28 md:px-8 md:pt-16">
        <section className="flex flex-col gap-10 md:gap-12">
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="show"
            className="glass-panel relative overflow-hidden rounded-[2rem] border border-white/10 p-8 pr-8 md:p-12 md:pr-16"
          >
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-violet-500/30 to-blue-500/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

            <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-[0.35em] text-violet-300/80">
              Microphone · Real-time audio analysis
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-5 max-w-4xl font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.07] tracking-tight md:text-6xl md:leading-[1.05]"
            >
              Make a Sound. Get a Reaction. 💥
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 md:text-xl"
            >
              SlapBrowser listens through your Mac&apos;s mic, measures the intensity of every sound spike, and fires a
              different funny reaction for each of 6 loudness tiers — all in the browser, zero installs.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/try"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-blue-500 px-8 py-4 text-base font-semibold text-white shadow-[0_0_40px_-8px_rgba(139,92,246,0.7)] transition hover:brightness-110 hover:shadow-[0_0_48px_-6px_rgba(59,130,246,0.65)]"
              >
                Try Now
                <span className="transition group-hover:translate-x-1">→</span>
              </Link>
              <p className="text-sm text-white/45">No install. Just allow mic and make some noise.</p>
            </motion.div>
          </motion.div>
        </section>

        <section>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight md:text-4xl"
          >
            How it works
          </motion.h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {steps.map((s, i) => (
              <motion.article
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: 0.08 * i, duration: 0.5 }}
                className="glass-panel rounded-2xl border border-white/10 p-6 md:p-8"
              >
                <span className="text-xs font-bold tabular-nums text-violet-300/90">{s.n}</span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60 md:text-base">{s.detail}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-[2rem] border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-transparent to-blue-500/10 p-8 md:p-12">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-[family-name:var(--font-display)] text-3xl font-bold md:text-4xl"
          >
            Features
          </motion.h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {features.map((f, i) => (
              <motion.li
                key={f}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.06 * i }}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 px-4 py-3 backdrop-blur-sm"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-violet-400 to-blue-400 shadow-[0_0_12px_rgba(167,139,250,0.9)]" />
                <span className="text-sm text-white/80 md:text-base">{f}</span>
              </motion.li>
            ))}
          </ul>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-6 md:p-8"
          >
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-emerald-100">Works great on Mac</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Optimised for <strong className="text-white">Mac + Chrome / Brave / Safari</strong>. Your built-in mic
              delivers clean audio for sharp, accurate spike detection across all 6 tiers.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="glass-panel rounded-2xl border border-white/10 p-6 md:p-8"
          >
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold">Privacy first</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              Audio is processed entirely in your browser using the Web Audio API — no audio data is ever recorded,
              stored, or sent to a server. The mic stream lives only while the tab is open.
            </p>
          </motion.div>
        </section>

        <section className="flex flex-col items-center gap-6 pb-8 text-center">
          <motion.h2
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-xl font-[family-name:var(--font-display)] text-2xl font-bold md:text-3xl"
          >
            How loud can you get?
          </motion.h2>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/try"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-10 py-4 text-lg font-semibold backdrop-blur-md transition hover:border-violet-400/50 hover:bg-violet-500/15"
            >
              Try SlapBrowser →
            </Link>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-white/40">
        SlapBrowser · mic-only · 100% client-side · no audio is ever stored or sent
      </footer>
    </div>
  );
}

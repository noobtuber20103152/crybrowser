"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAudio } from "@/hooks/useAudio";
import { pulseVibrate } from "@/lib/slap-feedback";

// ── Sound tier configuration ────────────────────────────────────────────────
// intensity is a 0–1 float derived from microphone amplitude.
// Tiers are evaluated top-to-bottom; first match wins.
const SOUND_TIERS = [
  {
    label: "Tier 1 · Whisper",
    range: "0 – 17%",
    min: 0,
    max: 0.17,
    file: "/sounds/bruh-sound-effect_WstdzdM.mp3",
    color: "from-sky-400 to-blue-500",
    badge: "bg-sky-500/20 text-sky-200",
    emoji: "🔵",
  },
  {
    label: "Tier 2 · Soft",
    range: "17 – 34%",
    min: 0.17,
    max: 0.34,
    file: "/sounds/funny-sound-that-will-make-you-to-laugh_1.mp3",
    color: "from-teal-400 to-emerald-500",
    badge: "bg-teal-500/20 text-teal-200",
    emoji: "🟢",
  },
  {
    label: "Tier 3 · Medium",
    range: "34 – 51%",
    min: 0.34,
    max: 0.51,
    file: "/sounds/aayein-meme.mp3",
    color: "from-yellow-400 to-amber-500",
    badge: "bg-yellow-500/20 text-yellow-200",
    emoji: "🟡",
  },
  {
    label: "Tier 4 · Loud",
    range: "51 – 68%",
    min: 0.51,
    max: 0.68,
    file: "/sounds/america-kya-kehta-tha.mp3",
    color: "from-orange-400 to-rose-500",
    badge: "bg-orange-500/20 text-orange-200",
    emoji: "🟠",
  },
  {
    label: "Tier 5 · Very Loud",
    range: "68 – 85%",
    min: 0.68,
    max: 0.85,
    file: "/sounds/screaming-goat.mp3",
    color: "from-rose-400 to-red-600",
    badge: "bg-rose-500/20 text-rose-200",
    emoji: "🔴",
  },
  {
    label: "Tier 6 · SLAP!",
    range: "85 – 100%",
    min: 0.85,
    max: 1.01,
    file: "/sounds/are-you-out-of-your-mind-greenscreen-change-quality-and-end-wont-cut-off_2.mp3",
    color: "from-fuchsia-400 via-violet-400 to-cyan-400",
    badge: "bg-fuchsia-500/20 text-fuchsia-200",
    emoji: "💥",
  },
] as const;

type Tier = (typeof SOUND_TIERS)[number];

type LogEntry = { tier: Tier; at: Date };

function getTier(intensity: number): Tier {
  return (
    SOUND_TIERS.find((t) => intensity >= t.min && intensity < t.max) ??
    SOUND_TIERS[SOUND_TIERS.length - 1]
  );
}

// Preload + play a sound (fire-and-forget, overlapping allowed)
const audioCache: Record<string, HTMLAudioElement> = {};
function playSound(file: string) {
  if (typeof window === "undefined") return;
  if (!audioCache[file]) {
    audioCache[file] = new Audio(file);
  }
  const el = audioCache[file]!.cloneNode() as HTMLAudioElement;
  el.volume = 0.85;
  void el.play().catch(() => {});
}

// ── Component ────────────────────────────────────────────────────────────────
export function TryExperience() {
  const [micListening, setMicListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeTier, setActiveTier] = useState<Tier | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);

  const slapCooldownRef = useRef(0);

  const handleAudioSpike = useCallback((_ts: number, intensity: number) => {
    const now = Date.now();
    if (now - slapCooldownRef.current < 450) return;
    slapCooldownRef.current = now;

    const tier = getTier(intensity);
    setActiveTier(tier);
    setLog((prev) => [{ tier, at: new Date() }, ...prev].slice(0, 6));
    playSound(tier.file);
    pulseVibrate([20, 30, 40]);

    window.setTimeout(() => setActiveTier((t) => (t === tier ? null : t)), 2500);
  }, []);

  const {
    permission: micPermission,
    level,
    start: startMic,
    stop: stopMic,
    supports: micSupports,
  } = useAudio({
    enabled: micListening,
    spikeSensitivity: 1,
    onSpike: handleAudioSpike,
  });

  const onEnableMic = async () => {
    setBusy(true);
    try {
      const p = await startMic();
      if (p === "granted") setMicListening(true);
    } finally {
      setBusy(false);
    }
  };

  const onDisableMic = () => {
    setMicListening(false);
    stopMic();
  };

  const micBadge = !micSupports
    ? "Unsupported"
    : !micListening
      ? "OFF"
      : micPermission === "granted"
        ? "ON"
        : micPermission === "denied"
          ? "Denied"
          : "Initializing";

  // Which tier bucket does the live level fall into?
  const liveTierIdx = SOUND_TIERS.findIndex(
    (t) => level >= t.min && level < t.max,
  );

  return (
    <div className="relative min-h-screen text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_0%,rgba(139,92,246,0.25),transparent)]" />

      <header className="relative z-10 border-b border-white/10 bg-black/25 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Link href="/" className="text-xs font-semibold tracking-[0.25em] text-violet-200/80">
            ← Home
          </Link>
          <span className="text-xs font-medium text-white/50">SlapBrowser / Try</span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 md:px-6 md:py-10">

        {/* ── Indicator ─────────────────────────────────────────────────────── */}
        <section className="glass-panel rounded-3xl border border-white/10 p-6 md:p-8">
          <div className="relative flex min-h-[160px] flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {activeTier ? (
                <motion.div
                  key={activeTier.label}
                  initial={{ opacity: 0, scale: 0.88, filter: "blur(8px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 1.06, filter: "blur(5px)" }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="text-5xl">{activeTier.emoji}</span>
                  <p
                    className={`bg-gradient-to-r ${activeTier.color} bg-clip-text text-2xl font-bold text-transparent md:text-3xl`}
                  >
                    {activeTier.label}
                  </p>
                  <p className="text-sm text-white/50">Intensity {activeTier.range}</p>
                </motion.div>
              ) : (
                <motion.p
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="text-xl font-semibold text-white/40 md:text-2xl"
                >
                  🎤 Make a sound…
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ── Microphone card ────────────────────────────────────────────────── */}
        <section className="glass-panel flex flex-col gap-4 rounded-2xl border border-white/10 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">Microphone</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                micBadge === "ON"
                  ? "bg-emerald-500/20 text-emerald-200"
                  : micBadge === "OFF"
                    ? "bg-white/10 text-white/50"
                    : "bg-rose-500/15 text-rose-200"
              }`}
            >
              {micBadge}
            </span>
          </div>

          {!micSupports ? (
            <p className="text-xs leading-relaxed text-white/50">Microphone capture isn&apos;t available here.</p>
          ) : (
            <>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onEnableMic}
                  disabled={busy || micListening || micPermission === "denied"}
                  className="flex-1 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-semibold backdrop-blur-sm transition enabled:hover:border-violet-400/35 enabled:hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {busy ? "Starting…" : micListening ? "Listening…" : "Enable Microphone"}
                </button>
                {micListening && (
                  <button
                    type="button"
                    onClick={onDisableMic}
                    className="rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-white/50 transition hover:border-rose-400/30 hover:text-rose-300"
                  >
                    Stop
                  </button>
                )}
              </div>
              {micPermission === "denied" && (
                <p className="text-[11px] text-rose-300/90">Mic denied. Allow access in browser or OS settings.</p>
              )}

              {/* Live level bar */}
              <div>
                <div className="mb-1.5 flex justify-between text-[11px] text-white/40">
                  <span>Live audio level</span>
                  <span>{(level * 100).toFixed(0)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-400"
                    animate={{ width: `${Math.min(100, level * 100)}%` }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                </div>
              </div>
            </>
          )}
        </section>

        {/* ── Tier map ───────────────────────────────────────────────────────── */}
        <section className="glass-panel rounded-2xl border border-white/10 p-5">
          <h2 className="mb-3 text-sm font-semibold text-white/80">Sound intensity map</h2>
          <div className="flex flex-col gap-2">
            {SOUND_TIERS.map((tier, idx) => {
              const isLive = micListening && liveTierIdx === idx;
              const isActive = activeTier === tier;
              return (
                <div
                  key={tier.label}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-200 ${
                    isActive
                      ? "border-white/20 bg-white/8 shadow-lg"
                      : isLive
                        ? "border-white/15 bg-white/5"
                        : "border-white/5 bg-black/20"
                  }`}
                >
                  <span className="text-lg">{tier.emoji}</span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-xs font-semibold text-white/85">{tier.label}</span>
                    <span className="text-[10px] text-white/35">Intensity {tier.range}</span>
                  </div>
                  {/* live pulse dot */}
                  {isLive && (
                    <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                  )}
                  {/* play button */}
                  <button
                    type="button"
                    onClick={() => playSound(tier.file)}
                    title="Preview sound"
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-white/50 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-white/80"
                  >
                    ▶ Preview
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Log ───────────────────────────────────────────────────────────── */}
        <section className="glass-panel rounded-2xl border border-white/10 p-5">
          <h3 className="text-sm font-semibold text-white/80">Recent detections</h3>
          {log.length === 0 ? (
            <p className="mt-3 text-xs text-white/35">Detections will appear here.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {log.map((e, i) => (
                <li
                  key={`${e.at.getTime()}-${i}`}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-black/25 px-3 py-2 text-xs"
                >
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${e.tier.badge}`}>
                    {e.tier.emoji} {e.tier.label}
                  </span>
                  <span className="font-mono text-white/40">
                    {e.at.toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

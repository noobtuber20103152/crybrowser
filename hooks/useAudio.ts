"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MicPermissionState = "unknown" | "granted" | "denied" | "unsupported";

const SPIKE_RATIO = 3.2;
const EMA_ALPHA = 0.08;
const AUDIO_SPIKE_COOLDOWN_MS = 120;

function readMicSupport(): boolean {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

export function useAudio(options: {
  /** When false, captured audio is stopped (e.g. user toggled mic off). */
  enabled: boolean;
  spikeSensitivity?: number;
  /** Called on a sound spike. intensity is a 0–1 value of how loud the spike was. */
  onSpike?: (timestamp: number, intensity: number) => void;
}) {
  const { enabled: micSessionActive, spikeSensitivity = 1, onSpike } = options;
  const onSpikeRef = useRef(onSpike);
  const spikeSensitivityRef = useRef(spikeSensitivity);

  useEffect(() => {
    onSpikeRef.current = onSpike;
  }, [onSpike]);

  useEffect(() => {
    spikeSensitivityRef.current = spikeSensitivity;
  }, [spikeSensitivity]);

  const [permission, setPermission] = useState<MicPermissionState>("unknown");
  const [level, setLevel] = useState(0);
  const levelRef = useRef(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const dataRef = useRef(new Float32Array(1024));
  const baselineRef = useRef(0.02);
  const lastSpikeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);

  const teardownOnly = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    analyserRef.current = null;
    baselineRef.current = 0.02;
    levelRef.current = 0;
  }, []);

  const stop = useCallback(() => {
    teardownOnly();
    setLevel(0);
  }, [teardownOnly]);

  const start = useCallback(async (): Promise<MicPermissionState> => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setPermission("unsupported");
      return "unsupported";
    }

    stop();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
      streamRef.current = stream;

      const ctx = new AudioContext();
      ctxRef.current = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      analyserRef.current = analyser;

      const buf = new Float32Array(analyser.fftSize);
      dataRef.current = buf;

      setPermission("granted");

      const loop = () => {
        const analyser = analyserRef.current;
        if (!analyser) return;
        analyser.getFloatTimeDomainData(buf);

        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          sum += Math.abs(buf[i]!);
        }
        const mean = sum / buf.length;
        const rms = Math.sqrt(
          buf.reduce((acc, v) => acc + v * v, 0) / buf.length,
        );

        const instant = Math.max(mean * 1.4, rms);
        levelRef.current = instant;

        const b = baselineRef.current;
        baselineRef.current = b + EMA_ALPHA * (instant - b);

        const sens = spikeSensitivityRef.current;
        const adaptive = Math.max(0.004, baselineRef.current * SPIKE_RATIO * sens);
        const now = performance.now();
        if (instant > adaptive + 0.012 * sens && now - lastSpikeRef.current > AUDIO_SPIKE_COOLDOWN_MS) {
          lastSpikeRef.current = now;
          const spikeIntensity = Math.min(1, instant * 8);
          onSpikeRef.current?.(Date.now(), spikeIntensity);
        }

        frameRef.current += 1;
        if (frameRef.current % 2 === 0) {
          const capped = Math.min(1, instant * 8);
          setLevel(capped);
        }

        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);

      return "granted";
    } catch {
      setPermission("denied");
      return "denied";
    }
  }, [stop]);

  useEffect(() => {
    if (!micSessionActive) {
      teardownOnly();
      const id = requestAnimationFrame(() => setLevel(0));
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [micSessionActive, teardownOnly]);

  useEffect(() => {
    return () => {
      teardownOnly();
    };
  }, [teardownOnly]);

  const [supports, setSupports] = useState(false);
  useEffect(() => {
    setSupports(readMicSupport());
  }, []);

  return {
    permission,
    level,
    levelRef,
    start,
    stop,
    supports,
  };
}

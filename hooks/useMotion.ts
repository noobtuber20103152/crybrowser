"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MotionPermissionState = "unknown" | "granted" | "denied" | "unsupported";

const DEFAULT_THRESHOLD = 30;
const DEFAULT_DEBOUNCE_MS = 1500;

export type MotionSample = {
  x: number;
  y: number;
  z: number;
  intensity: number;
};

function readMotionSupport(): boolean {
  return typeof window !== "undefined" && "DeviceMotionEvent" in window;
}

type DeviceMotionCtor = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<PermissionState>;
};

function needsRequestPermission(): boolean {
  if (typeof DeviceMotionEvent === "undefined") return false;
  const ctor = DeviceMotionEvent as DeviceMotionCtor;
  return typeof ctor.requestPermission === "function";
}

export function useMotion(options: {
  threshold: number;
  enabled: boolean;
  debounceMs?: number;
  onSpike?: (timestamp: number) => void;
}) {
  const { threshold, enabled, debounceMs = DEFAULT_DEBOUNCE_MS, onSpike } = options;
  const onSpikeRef = useRef(onSpike);

  useEffect(() => {
    onSpikeRef.current = onSpike;
  }, [onSpike]);

  const sampleRef = useRef<MotionSample>({ x: 0, y: 0, z: 0, intensity: 0 });
  const [permission, setPermission] = useState<MotionPermissionState>("unknown");
  const [uiSample, setUiSample] = useState<MotionSample>({
    x: 0,
    y: 0,
    z: 0,
    intensity: 0,
  });

  const lastSpikeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const frameCountRef = useRef(0);

  const [supports, setSupports] = useState(false);
  useEffect(() => {
    setSupports(readMotionSupport());
  }, []);

  const requestMotionPermission = useCallback(async (): Promise<MotionPermissionState> => {
    if (!supports) {
      setPermission("unsupported");
      return "unsupported";
    }

    if (needsRequestPermission()) {
      try {
        const ctor = DeviceMotionEvent as DeviceMotionCtor;
        const result = await ctor.requestPermission!();
        const next = result === "granted" ? "granted" : "denied";
        setPermission(next);
        return next;
      } catch {
        setPermission("denied");
        return "denied";
      }
    }

    setPermission("granted");
    return "granted";
  }, [supports]);

  useEffect(() => {
    if (!enabled || permission !== "granted") {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;

      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const intensity = Math.abs(x) + Math.abs(y) + Math.abs(z);

      sampleRef.current = { x, y, z, intensity };

      if (intensity > threshold) {
        const now = performance.now();
        if (now - lastSpikeRef.current >= debounceMs) {
          lastSpikeRef.current = now;
          onSpikeRef.current?.(Date.now());
        }
      }
    };

    window.addEventListener("devicemotion", handleMotion, true);

    const loop = () => {
      frameCountRef.current += 1;
      const s = sampleRef.current;
      if (frameCountRef.current % 2 === 0) {
        setUiSample({ ...s });
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("devicemotion", handleMotion, true);
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled, permission, threshold, debounceMs]);

  return {
    permission,
    requestMotionPermission,
    sample: uiSample,
    sampleRef,
    supports,
    needsPermissionRequest: supports && needsRequestPermission(),
  };
}

export { DEFAULT_THRESHOLD as DEFAULT_MOTION_THRESHOLD, DEFAULT_DEBOUNCE_MS };

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import type { GameConfig } from "@/config/game";

type WrongGuideEffect =
  | "text-shift"
  | "label-flicker"
  | "nav-shift"
  | "timestamp-drift"
  | "warning-flash"
  | "text-correction"
  | "visual-glitch"
  | "location-drift"
  | "observed-hint";

const MIN_INTERVAL = 8000;
const MAX_INTERVAL = 20000;
const INITIAL_MIN_DELAY = 30000;
const INITIAL_MAX_DELAY = 60000;
const ALL_EFFECTS: WrongGuideEffect[] = [
  "text-shift",
  "label-flicker",
  "nav-shift",
  "timestamp-drift",
  "warning-flash",
  "text-correction",
  "visual-glitch",
  "location-drift",
  "observed-hint",
];

function getRandomElement<T>(array: readonly T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

type EffectData =
  | { original: string; shifted: string }
  | { original: string; flicker: string }
  | { original: string; drifted: string }
  | { original: string; corrected: string }
  | string;

export function WrongGuideEffects({ effects }: { effects: GameConfig["effects"] }) {
  const {
    textShifts,
    labelFlickers,
    navShifts,
    timestampDrifts,
    warningFlashes,
    textCorrections,
    locationDrifts,
    observedHints,
  } = effects;

  const [activeEffect, setActiveEffect] = useState<WrongGuideEffect | null>(null);
  const [effectData, setEffectData] = useState<EffectData | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [warningText, setWarningText] = useState("");
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const activeEffectRef = useRef<WrongGuideEffect | null>(null);
  const triggerEffectRef = useRef<() => void>(() => {});

  const triggerEffect = useCallback(() => {
    if (!mountedRef.current) return;

    const availableEffects = ALL_EFFECTS.filter((effect) => effect !== activeEffectRef.current);
    if (availableEffects.length === 0) return;

    const effect = getRandomElement(availableEffects);
    activeEffectRef.current = effect;
    setActiveEffect(effect);

    if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);

    switch (effect) {
      case "text-shift": {
        setEffectData(getRandomElement(textShifts));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(3000, 6000));
        break;
      }
      case "label-flicker": {
        setEffectData(getRandomElement(labelFlickers));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(100, 300));
        break;
      }
      case "nav-shift": {
        setEffectData(getRandomElement(navShifts));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(2000, 4000));
        break;
      }
      case "timestamp-drift": {
        setEffectData(getRandomElement(timestampDrifts));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(5000, 10000));
        break;
      }
      case "warning-flash": {
        setWarningText(getRandomElement(warningFlashes));
        setShowWarning(true);
        clearTimeoutRef.current = setTimeout(() => setShowWarning(false), getRandomInt(1500, 3000));
        break;
      }
      case "text-correction": {
        setEffectData(getRandomElement(textCorrections));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(8000, 15000));
        break;
      }
      case "visual-glitch": {
        setEffectData("moderate");
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(50, 200));
        break;
      }
      case "location-drift": {
        setEffectData(getRandomElement(locationDrifts));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(3000, 6000));
        break;
      }
      case "observed-hint": {
        setEffectData(getRandomElement(observedHints));
        clearTimeoutRef.current = setTimeout(() => setActiveEffect(null), getRandomInt(4000, 8000));
        break;
      }
    }

    intervalRef.current = setTimeout(
      () => triggerEffectRef.current(),
      getRandomInt(MIN_INTERVAL, MAX_INTERVAL)
    );
  }, [
    textShifts,
    labelFlickers,
    navShifts,
    timestampDrifts,
    warningFlashes,
    textCorrections,
    locationDrifts,
    observedHints,
  ]);

  useEffect(() => {
    triggerEffectRef.current = triggerEffect;
  }, [triggerEffect]);

  useEffect(() => {
    mountedRef.current = true;
    intervalRef.current = setTimeout(
      () => triggerEffectRef.current(),
      getRandomInt(INITIAL_MIN_DELAY, INITIAL_MAX_DELAY)
    );

    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearTimeout(intervalRef.current);
      if (clearTimeoutRef.current) clearTimeout(clearTimeoutRef.current);
    };
  }, []);

  return (
    <>
      {showWarning && (
        <div
          className={cn(
            "fixed top-20 left-1/2 -translate-x-1/2 z-[500] px-4 py-2 rounded-base",
            "bg-accent-red/90 text-fg-primary text-xs font-medium tracking-wider uppercase",
            "animate-fade-in"
          )}
          role="alert"
          aria-live="assertive"
        >
          {warningText}
        </div>
      )}

      {activeEffect === "text-shift" && effectData && typeof effectData !== "string" && "shifted" in effectData && (
        <div
          className={cn(
            "fixed bottom-20 left-1/2 -translate-x-1/2 z-[500] px-4 py-2 rounded-base",
            "bg-bg-primary/95 backdrop-blur-sm border border-accent-red/30",
            "text-fg-secondary text-sm animate-fade-in"
          )}
          aria-live="polite"
        >
          <span className="line-through text-accent-red/50">{effectData.original}</span>
          <span className="ml-2 text-accent-red">{effectData.shifted}</span>
        </div>
      )}

      {activeEffect === "text-correction" && effectData && typeof effectData !== "string" && "corrected" in effectData && (
        <div
          className={cn(
            "fixed bottom-20 left-1/2 -translate-x-1/2 z-[500] max-w-md px-4 py-3 rounded-base",
            "bg-bg-primary/95 backdrop-blur-sm border border-accent-red/30",
            "text-fg-secondary text-sm animate-fade-in"
          )}
          aria-live="polite"
        >
          <p className="text-accent-red/50 line-through">{effectData.original}</p>
          <p className="text-accent-red mt-1">{effectData.corrected}</p>
        </div>
      )}

      {activeEffect === "observed-hint" && effectData && typeof effectData === "string" && (
        <div
          className={cn(
            "fixed top-24 right-6 z-[500] max-w-xs px-3 py-2 rounded-base",
            "bg-bg-primary/95 backdrop-blur-sm border border-border-primary",
            "text-fg-tertiary text-xs animate-fade-in"
          )}
          aria-live="polite"
        >
          {effectData}
        </div>
      )}
    </>
  );
}

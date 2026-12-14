"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

export interface CountdownState {
  isMounted: boolean;
  isExpired: boolean;
  parts: CountdownParts;
}

const EMPTY_PARTS: CountdownParts = {
  days: "00",
  hours: "00",
  minutes: "00",
  seconds: "00",
};

const listeners = new Set<() => void>();
let currentSecond = 0;
let intervalId: number | null = null;

const tick = () => {
  const next = Math.floor(Date.now() / 1000);
  if (next !== currentSecond) {
    currentSecond = next;
    listeners.forEach((listener) => listener());
  }
};

const subscribeClock = (listener: () => void) => {
  if (listeners.size === 0) {
    currentSecond = Math.floor(Date.now() / 1000);
    intervalId = window.setInterval(tick, 1000);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
};

const getClientSecond = () => {
  if (currentSecond === 0) {
    currentSecond = Math.floor(Date.now() / 1000);
  }
  return currentSecond;
};

const getServerSecond = () => null;

const pad = (value: number) => String(value).padStart(2, "0");

export function useCountdown(endsAt: string, enabled = true): CountdownState {
  const nowSecond = useSyncExternalStore(
    subscribeClock,
    getClientSecond,
    getServerSecond,
  );

  const endMs = new Date(endsAt).getTime();
  const isValidDate = !Number.isNaN(endMs);

  if (!enabled || !isValidDate) {
    return {
      isMounted: nowSecond !== null,
      isExpired: true,
      parts: EMPTY_PARTS,
    };
  }

  if (nowSecond === null) {
    return { isMounted: false, isExpired: false, parts: EMPTY_PARTS };
  }

  const remainingSeconds = Math.max(0, Math.floor(endMs / 1000) - nowSecond);
  if (remainingSeconds <= 0) {
    return { isMounted: true, isExpired: true, parts: EMPTY_PARTS };
  }

  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  return {
    isMounted: true,
    isExpired: false,
    parts: {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
    },
  };
}

interface PromoCountdownProps {
  countdown: CountdownState;
  label?: string;
  className?: string;
}

const TIME_UNITS: { key: keyof CountdownParts; suffix: string }[] = [
  { key: "days", suffix: "d" },
  { key: "hours", suffix: "h" },
  { key: "minutes", suffix: "m" },
  { key: "seconds", suffix: "s" },
];

const PromoCountdown = ({
  countdown,
  label = "Limited studio rate",
  className,
}: PromoCountdownProps) => {
  if (countdown.isExpired) return null;

  const { isMounted, parts } = countdown;

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 90,
        damping: 18,
        delay: 0.35,
      }}
      viewport={{ amount: 0.3, once: true }}
      className={cn("flex justify-center pt-1", className)}
    >
      <div
        role="timer"
        aria-live="off"
        aria-label={`${label}, ends in ${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds`}
        className="inline-flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 rounded-full border border-border/60 bg-foreground/[0.03] px-4 py-2 text-xs backdrop-blur-sm sm:px-5"
      >
        <span className="inline-flex items-center gap-2 font-medium tracking-widest text-foreground/70 uppercase">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse"
          />
          {label}
        </span>

        <span
          aria-hidden="true"
          className="hidden h-3 w-px bg-border/60 sm:block"
        />

        <span
          className={cn(
            "inline-flex items-center gap-2 tabular-nums transition-opacity duration-300",
            isMounted ? "opacity-100" : "opacity-0",
          )}
        >
          {TIME_UNITS.map(({ key, suffix }) => (
            <span key={key} className="inline-flex items-baseline gap-0.5">
              <span className="font-medium text-foreground">{parts[key]}</span>
              <span className="text-foreground/45">{suffix}</span>
            </span>
          ))}
        </span>
      </div>
    </motion.div>
  );
};

export default PromoCountdown;

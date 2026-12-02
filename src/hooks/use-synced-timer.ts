import { TimerState } from "@/types/contest";
import { useEffect, useRef, useState } from "react";

interface UseSyncedTimerOptions {
  timer?: TimerState;
  clockOffset?: number;
  onSecondTick?: (secondsLeft: number) => void;
}

export function useSyncedTimer({
  timer,
  clockOffset = 0,
  onSecondTick,
}: UseSyncedTimerOptions) {
  const status = timer?.status || "idle";
  const duration = timer?.duration || 0;
  const endsAt = timer?.endsAt ?? null;
  const baseRemainingMs = timer?.remainingMs ?? duration * 1000;

  const computeRemainingMs = () => {
    if (status === "running" && endsAt) {
      const estimatedServerNow = Date.now() + clockOffset;
      return Math.max(0, endsAt - estimatedServerNow);
    }
    if (status === "ended") return 0;
    return Math.max(0, baseRemainingMs);
  };

  const [remainingMs, setRemainingMs] = useState<number>(computeRemainingMs);
  const lastTickSecondRef = useRef<number | null>(null);
  const onTickRef = useRef(onSecondTick);
  onTickRef.current = onSecondTick;

  useEffect(() => {
    const initial = computeRemainingMs();
    setRemainingMs(initial);
    lastTickSecondRef.current = Math.ceil(initial / 1000);

    if (status !== "running" || !endsAt) return;

    const interval = setInterval(() => {
      const nextMs = Math.max(0, endsAt - (Date.now() + clockOffset));
      setRemainingMs(nextMs);

      const nextSec = Math.ceil(nextMs / 1000);
      if (
        nextSec > 0 &&
        lastTickSecondRef.current !== null &&
        nextSec < lastTickSecondRef.current
      ) {
        onTickRef.current?.(nextSec);
      }
      lastTickSecondRef.current = nextSec;
    }, 100);

    return () => clearInterval(interval);
  }, [status, endsAt, baseRemainingMs, duration, clockOffset]);

  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const totalMs = Math.max(1, duration * 1000);
  const progress = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));

  return {
    status,
    duration,
    remainingMs,
    remainingSeconds,
    progress,
    isIdle: status === "idle",
    isRunning: status === "running",
    isPaused: status === "paused",
    isEnded: status === "ended" || (status === "running" && remainingMs <= 0),
  };
}

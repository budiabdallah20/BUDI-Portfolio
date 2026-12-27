"use client";

import { useEffect, useState } from "react";

/** Live clock tick. Null until mounted — the bar renders a stable placeholder
 *  during SSR/first paint so hydration never mismatches on live time. */
export function useNow(intervalMs = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      if (document.visibilityState === "hidden") return;
      const instant = new Date();
      setNow(instant);
      timer = window.setTimeout(sync, intervalMs - instant.getTime() % intervalMs);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    return (): void => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [intervalMs]);

  return now;
}

"use client";

import { useEffect, useState } from "react";
import { useMediaQuery } from "@astryxdesign/core/hooks";

/**
 * Reveals `total` items one at a time, `interval` ms apart, so a pre-generated
 * result reads as work happening. With reduced motion, or once `isDone` is
 * true, everything shows at once. To replay, remount the caller (change its
 * key) so the count starts again from zero.
 */
export function useStagedReveal({
  total,
  interval,
  isDone,
  onDone,
}: {
  total: number;
  interval: number;
  isDone: boolean;
  onDone: () => void;
}) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isDone) return;
    if (reduceMotion) {
      onDone();
      return;
    }
    let c = 0;
    const timer = window.setInterval(() => {
      c += 1;
      setCount(c);
      if (c >= total) {
        window.clearInterval(timer);
        onDone();
      }
    }, interval);
    return () => window.clearInterval(timer);
    // onDone comes from the parent; the run restarts only when its inputs do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, interval, isDone, reduceMotion]);

  return isDone || reduceMotion ? total : count;
}

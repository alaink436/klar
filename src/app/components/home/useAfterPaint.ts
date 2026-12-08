"use client";

import { useEffect, useState } from "react";

// True once the browser has had an idle moment after the first paint. The
// glass title and the phone stay hidden until their own first frame, so the
// three.js work can wait there instead of sitting in front of the clouds.
export default function useAfterPaint() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const go = () => setOn(true);
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(go, { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = window.setTimeout(go, 400);
    return () => window.clearTimeout(id);
  }, []);
  return on;
}

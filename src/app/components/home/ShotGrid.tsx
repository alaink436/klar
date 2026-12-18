"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// Store screenshots under each app are below the fold. Leaving the <img> out of
// the first document keeps those files off the first request; they load when
// the strip is close. The files themselves are already the size the strip
// draws (about 480px wide), so the request is that file and not a second copy.
export default function ShotGrid({ shots, name }: { shots: string[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setOn(true);
      },
      { rootMargin: "240px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="mt-5 grid h-[clamp(170px,21vw,260px)] grid-cols-3 gap-2 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] md:mt-4 md:grid-cols-5 md:gap-3"
    >
      {on &&
        shots.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={`${name} screenshot ${i + 1}`}
            width={660}
            height={1434}
            unoptimized
            className={`h-auto w-full rounded-[16px] ${i >= 3 ? "hidden md:block" : ""}`}
          />
        ))}
    </div>
  );
}

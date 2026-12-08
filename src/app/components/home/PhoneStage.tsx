"use client";

import dynamic from "next/dynamic";
import NextImage from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import useAfterPaint from "./useAfterPaint";
import useOnScreen from "./useOnScreen";

// The cinematic shot under the headline: frame, clouds and the app's store
// screenshots under the phone. The phone itself is PhoneStageScene (three.js,
// loaded after the page). It follows the beam pill: when the pill names an app,
// its phone turns in and its screenshots come with it (Alain, 2026-11-04). A
// click on the phone or a screenshot jumps to the app's section.

const Scene = dynamic(() => import("./scenes").then((m) => m.PhoneStageScene), { ssr: false });

// the phone model. Not preloaded with the document: the file is 733 KB and the
// canvas stays invisible until its first frame, so an early fetch only delays
// the clouds and the type. The scene asks for it once it mounts.
export const PHONE = "/home/3d/iphone.glb";

// how long the old screenshots take to go out (home-pop-out, 0.3 s, plus the stagger)
const OUT_MS = 450;

export type StageApp = { id: string; name: string; icon: string; play?: string; soon: boolean; forSale: boolean; shots: string[] };

export default function PhoneStage({ apps }: { apps: StageApp[] }) {
  // The clouds sit in a <picture>, which React does not preload. They are the
  // large image in the first viewport; the model can wait.
  preload("/home/3d/clouds-tall.webp", { as: "image", fetchPriority: "high" });
  preload("/home/3d/clouds-wide.webp", { as: "image", fetchPriority: "high" });
  const box = useRef<HTMLDivElement>(null);
  const run = useOnScreen(box);
  const [active, setActive] = useState(0); // the pill starts on the first app
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  // The model is 733 KB and invisible until its first frame. Mounting it with
  // the document pulled that file in ahead of the clouds.
  const model = useAfterPaint();

  useEffect(() => {
    const on = (e: Event) => setActive((e as CustomEvent<number>).detail);
    window.addEventListener("klar:beam", on);
    return () => window.removeEventListener("klar:beam", on);
  }, []);

  // the next app's tiles, at the size they are drawn (not the 660px files),
  // once the first paint is done
  useEffect(() => {
    if (!model) return;
    const next = apps[(active + 1) % apps.length];
    next.shots.forEach((src) => {
      const img = new window.Image();
      img.src = `/_next/image?url=${encodeURIComponent(src)}&w=256&q=75`;
    });
  }, [active, apps, model]);

  // the screenshots shown lag behind the phone: the old ones go out first
  // (Alain, 2026-11-04: "auch ease out"), then the new ones come in
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setShown(active), OUT_MS);
    return () => window.clearTimeout(t);
  }, [active]);
  const leaving = shown !== active;

  const app = apps[active];
  const tiles = apps[shown];

  return (
    <div ref={box} className="relative mt-8 md:mt-10">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[1600px] [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] sm:aspect-[16/9] lg:aspect-[2.3/1]">
        <picture>
          <source media="(min-width: 640px)" srcSet="/home/3d/clouds-wide.webp" />
          <img src="/home/3d/clouds-tall.webp" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-bottom" />
        </picture>
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}>
          {model && <Scene apps={apps} active={active} onReady={onReady} run={run} />}
        </div>
        <a href={`#${app.id}`} aria-hidden="true" tabIndex={-1} className="absolute inset-x-[30%] inset-y-[12%]" />
      </div>

      {/* each screenshot its own tile ("darunter unterteilt", Alain 2026-11-04);
          name and stores are on the phone's screen */}
      <a
        key={tiles.id}
        href={`#${tiles.id}`}
        aria-label={`${tiles.name}: jump to the app`}
        className="mx-auto flex max-w-[1100px] justify-center gap-2 px-5 pb-12 sm:gap-3 md:pb-16"
      >
        {tiles.shots.map((src, i) => (
          <NextImage
            key={src}
            src={src}
            alt=""
            width={660}
            height={1434}
            sizes="130px"
            className={`${leaving ? "home-pop-out" : "home-pop"} h-auto min-w-0 max-w-[130px] flex-1 rounded-[14px] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.4)] ${i >= 3 ? "hidden sm:block" : ""}`}
            style={{ animationDelay: `${i * (leaving ? 30 : 60)}ms` }}
          />
        ))}
      </a>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Film } from "lucide-react";

const CLIPS = [
  { src: "/media/hero/floral.mp4", poster: "/media/hero/floral.jpg", label: "Floral print" },
  { src: "/media/hero/burgundy.mp4", label: "Burgundy knit" },
  { src: "/media/hero/terracotta.mp4", label: "Terracotta ruffle" },
  { src: "/media/hero/chocolate-maxi.mp4", label: "Chocolate maxi" },
  { src: "/media/hero/black.mp4", label: "Black asymmetric" },
];

/**
 * Hero video that plays each clip in full, then moves to the next one.
 *
 * Mobile first: the video fills the first screen and the copy sits over its lower part.
 * From the tablet breakpoint up, the copy sits beside an arched video frame.
 * Visitors can pick a clip with the numbered buttons. With reduced motion on, the first clip loops.
 * If the browser blocks autoplay, the player controls appear so the clip can still be started.
 */
export function HeroReel({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [reduce, setReduce] = useState(false);
  const [controls, setControls] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || reduce) return;
    const attempt = v.play();
    if (attempt && typeof attempt.then === "function") {
      attempt
        .then(() => setControls(false))
        .catch((err: unknown) => {
          // Only a real autoplay block shows the controls. Switching clips interrupts the
          // previous request (AbortError), which must not leave the player visible.
          if (err instanceof DOMException && err.name === "NotAllowedError") setControls(true);
        });
    }
  }, [index, reduce]);

  const clip = CLIPS[index];
  const next = () => setIndex((i) => (i + 1) % CLIPS.length);

  return (
    <div className="relative isolate overflow-hidden bg-espresso text-cream md:bg-cream md:text-espresso">
      <div className="relative flex min-h-[560px] flex-col justify-end md:mx-auto md:min-h-0 md:max-w-7xl md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-16 md:px-8 md:py-16 lg:gap-24">
        {/* Media: full-bleed on phones, arched frame from tablet up */}
        <div className="absolute inset-0 md:static md:order-2 md:w-[400px] lg:w-[440px]">
          <div className="relative h-full w-full overflow-hidden md:aspect-[9/14] md:rounded-t-[999px] md:rounded-b-[28px] md:bg-blush md:shadow-[0_40px_70px_-35px_rgba(93,59,46,0.55)]">
            <video
              key={clip.src}
              ref={videoRef}
              className="h-full w-full object-cover"
              src={clip.src}
              poster={clip.poster ?? "/media/hero-poster.jpg"}
              controls={controls}
              autoPlay
              muted
              playsInline
              preload="metadata"
              loop={reduce}
              onEnded={() => {
                if (!reduce) next();
              }}
              aria-label={`Teeark collection video: ${clip.label}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={clip.poster ?? "/media/hero-poster.jpg"} alt={`Teeark collection: ${clip.label}`} className="h-full w-full object-cover" />
            </video>
          </div>
          {/* Legibility gradient over the video on phones only */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso via-espresso/55 to-espresso/10 md:hidden" />
        </div>

        {/* Copy and actions */}
        <div className="relative z-10 px-5 pb-8 pt-40 md:order-1 md:px-0 md:pb-0 md:pt-0">
          {children}

          <div role="group" aria-label="Choose a video" className="mt-7 flex items-center gap-2 md:mt-10">
            <Film className="mr-1 h-4 w-4 opacity-80" aria-hidden="true" />
            <span className="sr-only">Choose a clip</span>
            {CLIPS.map((c, i) => (
              <button
                key={c.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                aria-label={`Video ${i + 1}: ${c.label}`}
                title={c.label}
                className={`flex h-10 w-10 items-center justify-center rounded-full border text-[12px] font-medium transition ${
                  i === index
                    ? "border-cream bg-cream text-espresso md:border-brown md:bg-brown md:text-cream"
                    : "border-cream/50 text-cream hover:border-cream md:border-blush-deep/30 md:text-muted md:hover:border-brown md:hover:text-brown"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

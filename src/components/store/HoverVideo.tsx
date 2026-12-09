"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  poster?: string;
  alt: string;
  className?: string;
  /** "hover": plays while the pointer is over it (touch screens: plays when on screen). "loop": always plays, looped. */
  mode?: "hover" | "loop";
  /** "cover" crops to fill the frame; "contain" shows the whole clip. */
  fit?: "cover" | "contain";
};

/**
 * Product video, lazy-loaded.
 * Until the card is close to the screen, only the poster image is downloaded. The video file is requested
 * after that, so a long shop page does not fetch every clip up front.
 * Muted and inline so it plays on phones without a tap. Reduced motion shows the poster only.
 */
export function HoverVideo({ src, poster, alt, className = "", mode = "hover", fit = "cover" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(mode === "loop");

  // Start loading once the element is within 300px of the viewport.
  useEffect(() => {
    if (near || !wrapRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(wrapRef.current);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;

    if (mode === "loop") {
      if (!reduce) void v.play().catch(() => {});
      return;
    }
    if (touch) {
      // No hover on phones: play while the card is on screen.
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !reduce) void v.play().catch(() => {});
          else v.pause();
        },
        { threshold: 0.6 },
      );
      io.observe(v);
      return () => io.disconnect();
    }
  }, [mode, near]);

  const play = () => {
    const v = ref.current;
    if (v && mode === "hover" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void v.play().catch(() => {});
    }
  };
  const stop = () => {
    const v = ref.current;
    if (v && mode === "hover") {
      v.pause();
      v.currentTime = 0;
    }
  };

  const fitClass = fit === "contain" ? "object-contain" : "object-cover";

  return (
    <div ref={wrapRef} className={`h-full w-full ${className}`}>
      {near ? (
        <video
          ref={ref}
          src={src}
          poster={poster}
          aria-label={alt}
          muted
          loop
          playsInline
          autoPlay={mode === "loop"}
          preload={mode === "loop" ? "auto" : "metadata"}
          onPointerEnter={play}
          onPointerLeave={stop}
          className={`${fitClass} h-full w-full`}
        >
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt={alt} className={`${fitClass} h-full w-full`} />
          ) : null}
        </video>
      ) : poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt={alt} loading="lazy" decoding="async" className={`${fitClass} h-full w-full`} />
      ) : null}
    </div>
  );
}

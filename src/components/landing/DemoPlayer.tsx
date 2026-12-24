"use client";

// The product demo on the landing page. Unlike the sign-in one (../DemoVideo.tsx) it waits for a tap: until then
// only the poster is downloaded, and because of the tap it can start with sound.
import { useRef, useState } from "react";
import { DEMO_LABEL } from "@/lib/demoLabel";

/** Tailwind `md`, matching the frame's and the poster's switch from vertical to landscape. */
const LANDSCAPE_QUERY = "(min-width: 768px)";

export function DemoPlayer() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  const start = () => {
    const el = video.current;
    if (!el) return;
    setFailed(false);
    setStarted(true);
    // Set the file and play inside the tap itself, or Safari refuses to play with sound.
    el.src = `/demo/${window.matchMedia(LANDSCAPE_QUERY).matches ? "landscape" : "vertical"}.mp4`;
    // If play is refused, the video's own controls are there to start it.
    el.play().catch(() => {});
    el.focus({ preventScroll: true });
  };

  return (
    <div className="mx-auto w-full max-w-[320px] md:max-w-[960px]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[20px] bg-[#14161c] shadow-xl md:aspect-video">
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-contain"
          aria-label={DEMO_LABEL}
          aria-hidden={!started}
          tabIndex={started ? 0 : -1}
          controls={started}
          playsInline
          preload="none"
          onError={() => {
            setStarted(false);
            setFailed(true);
          }}
        />
        {!started && (
          <button
            type="button"
            onClick={start}
            aria-label="Play the demo, 58 seconds, with sound"
            className="group absolute inset-0 cursor-pointer rounded-[20px] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#fbf8f2]"
          >
            <picture>
              <source media={LANDSCAPE_QUERY} srcSet="/demo/landscape.jpg" />
              <img src="/demo/vertical.jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
            </picture>
            <span className="absolute inset-0 grid place-items-center bg-black/25 transition-colors group-hover:bg-black/15">
              <span className="inline-flex items-center gap-2.5 rounded-full bg-[#fbf8f2] px-[22px] py-[13px] text-[15px] font-semibold text-[#14161c] shadow-xl">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                  <path d="M2 1.2v11.6a.7.7 0 0 0 1.07.6l9.2-5.8a.7.7 0 0 0 0-1.2l-9.2-5.8A.7.7 0 0 0 2 1.2Z" />
                </svg>
                Watch the demo · 0:58
              </span>
            </span>
          </button>
        )}
      </div>
      <p role="status" className="text-center text-sm text-[#5f626b]">
        {failed && <span className="mt-3 block">The demo couldn&apos;t load. Check your connection and try again.</span>}
      </p>
    </div>
  );
}

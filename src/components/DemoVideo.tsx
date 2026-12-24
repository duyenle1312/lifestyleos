"use client";

// The product demo next to the sign-in form. Plays muted on its own (browsers block sound without a tap);
// "Sound on" restarts it from the beginning with audio. Landscape beside the form on wide screens,
// vertical below it on phones. The story is told by on-screen text, so it works without sound.
import { useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { SPLIT_VIEW_QUERY, useMediaQuery } from "@/lib/useMediaQuery";

const DEMO_LABEL =
  "Demo of Lifestyle OS: make a shopping list, tick it off offline, scan a German receipt, check the English translation and add it to your expenses and pantry.";

export function DemoVideo({ className = "" }: { className?: string }) {
  const wide = useMediaQuery(SPLIT_VIEW_QUERY);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const shape = wide ? "landscape" : "vertical";
  // Remounted when the shape changes, so the player state always belongs to the file on screen.
  return <Player key={shape} shape={shape} autoPlay={!reducedMotion} className={className} />;
}

function Player({
  shape,
  autoPlay,
  className,
}: {
  shape: "landscape" | "vertical";
  autoPlay: boolean;
  className: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  // Offline, or the file is missing: the form stands on its own.
  if (failed) return null;

  // A refused play() leaves the video paused, and the button already says "Play".
  const play = () => void video.current?.play().catch(() => {});

  const togglePlay = () => {
    if (video.current?.paused) play();
    else video.current?.pause();
  };

  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    const next = !muted;
    // Set on the element too: Safari only allows sound when it is unmuted inside the tap itself.
    el.muted = next;
    setMuted(next);
    if (!next) {
      el.currentTime = 0;
      play();
    }
  };

  const button =
    "flex h-11 items-center gap-1.5 rounded-full bg-ios-blue/10 px-4 text-[15px] font-semibold text-ios-blue";

  return (
    <div className={className}>
      <video
        ref={video}
        src={`/demo/${shape}.mp4`}
        poster={`/demo/${shape}.jpg`}
        width={shape === "landscape" ? 1280 : 720}
        height={shape === "landscape" ? 720 : 1280}
        className="block h-auto w-full rounded-[20px] bg-[#14161c] shadow-xl"
        aria-label={DEMO_LABEL}
        autoPlay={autoPlay}
        muted={muted}
        loop={muted}
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {/* Below the video, not on it: the demo's own buttons and totals reach its bottom edge. */}
      <div className="mt-4 flex justify-center gap-2">
        <button type="button" onClick={togglePlay} aria-label={playing ? "Pause demo" : "Play demo"} className={button}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={toggleSound} className={button}>
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          {muted ? "Sound on" : "Sound off"}
        </button>
      </div>
    </div>
  );
}

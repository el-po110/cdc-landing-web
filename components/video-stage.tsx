"use client";

import { useState } from "react";
import catalog from "@/data/videos.json";

type Video = {
  title: string;
  link: string;
};

const videos = catalog.videos as Video[];

function youtubeId(link: string) {
  const url = new URL(link);
  return url.searchParams.get("v") ?? "";
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  const path = direction === "left" ? "M16 1 L2 12 L16 23 Z" : "M2 1 L16 12 L2 23 Z";

  return (
    <svg width="22" height="26" viewBox="0 0 18 24" aria-hidden="true">
      <path d={path} fill="currentColor" />
    </svg>
  );
}

const arrowButton =
  "flex shrink-0 items-center justify-center text-signal-red transition-opacity hover:opacity-70";

export function VideoStage() {
  const [index, setIndex] = useState(0);
  const video = videos[index];
  const id = youtubeId(video.link);

  const step = (delta: number) => {
    setIndex((current) => (current + delta + videos.length) % videos.length);
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center px-[20px] pt-[var(--nav-height)] pb-[96px]">
      <div className="grid w-full max-w-[1100px] grid-cols-1 items-center gap-x-4 md:grid-cols-[auto_minmax(0,1fr)_auto]">
        <button
          type="button"
          aria-label="Video anterior"
          onClick={() => step(-1)}
          className={`${arrowButton} col-start-1 row-start-1 hidden md:flex`}
        >
          <Arrow direction="left" />
        </button>
        <div className="col-start-1 row-start-1 aspect-video w-full max-w-[min(100%,calc((100dvh-280px)*16/9))] justify-self-center overflow-hidden bg-black md:col-start-2">
          <iframe
            key={id}
            src={`https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1`}
            title={video.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <button
          type="button"
          aria-label="Video siguiente"
          onClick={() => step(1)}
          className={`${arrowButton} col-start-3 row-start-1 hidden md:flex`}
        >
          <Arrow direction="right" />
        </button>
        <div className="col-start-1 row-start-2 mt-4 flex w-full max-w-[min(100%,calc((100dvh-280px)*16/9))] items-center justify-center gap-3 justify-self-center md:col-start-2">
          <button
            type="button"
            aria-label="Video anterior"
            onClick={() => step(-1)}
            className={`${arrowButton} md:hidden`}
          >
            <Arrow direction="left" />
          </button>
          <h1 className="min-w-0 text-center text-[22px] leading-[1.25] font-extrabold tracking-[-0.036em] text-pure-white [-webkit-text-stroke:1px_#000] [paint-order:stroke_fill] sm:text-[28px]">
            {video.title}
          </h1>
          <button
            type="button"
            aria-label="Video siguiente"
            onClick={() => step(1)}
            className={`${arrowButton} md:hidden`}
          >
            <Arrow direction="right" />
          </button>
        </div>
      </div>
    </main>
  );
}

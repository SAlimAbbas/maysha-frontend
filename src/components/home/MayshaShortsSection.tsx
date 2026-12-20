"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Play,
  ChevronLeft,
  ChevronRight,
  X,
  Volume2,
  VolumeX,
  Eye,
  ShoppingBag,
  ArrowRight,
  Pause,
} from "lucide-react";
import { VideoShort } from "@/types";

interface MayshaShortsSectionProps {
  shorts: VideoShort[];
}

function formatViews(count: number): string {
  if (!count || count <= 0) return "";
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

export default function MayshaShortsSection({
  shorts = [],
}: MayshaShortsSectionProps) {
  const items = shorts.slice(0, 12);
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const [viewsMap, setViewsMap] = useState<Record<string, number>>({});

  const slideByCard = useCallback((direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;

    const firstCard = el.querySelector<HTMLElement>("[data-short-card]");
    const step = firstCard ? firstCard.offsetWidth + 16 : 260;

    if (direction === "right") {
      const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 20;
      if (nearEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    } else {
      if (el.scrollLeft <= 10) {
        el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      } else {
        el.scrollBy({ left: -step, behavior: "smooth" });
      }
    }
  }, []);

  // Auto-slide every 4.5s (pauses when hovering or watching a short)
  useEffect(() => {
    if (items.length <= 1 || isPaused || activeIndex !== null) return;
    const timer = setInterval(() => {
      slideByCard("right");
    }, 4500);
    return () => clearInterval(timer);
  }, [items.length, isPaused, activeIndex, slideByCard]);

  // Modal keyboard controls
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, items.length]);

  const handleOpenShort = (idx: number) => {
    setActiveIndex(idx);
    setIsVideoPaused(false);
    const short = items[idx];
    if (!short) return;

    setViewsMap((prev) => ({
      ...prev,
      [short.id]: (prev[short.id] ?? short.viewsCount ?? 0) + 1,
    }));

    // Record view asynchronously without blocking playback
    fetch(`/api/bff/shorts/${short.id}/view`, {
      method: "POST",
      headers: { "X-Requested-With": "maysha" },
    }).catch(() => {});
  };

  const toggleVideoPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsVideoPaused(false);
    } else {
      vid.pause();
      setIsVideoPaused(true);
    }
  };

  if (!items || items.length === 0) return null;

  const activeShort = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      <section
        className="py-12 md:py-16 bg-[#FBF9F5] border-t border-[#E8E3DA]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-8">
          {/* Header matching reference centered editorial aesthetic with subtle play badge */}
          <div className="relative flex items-center justify-center mb-8">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#1A1A1A] tracking-tight inline-flex items-center gap-2.5">
                <span>Maysha Shorts</span>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-6 h-5 rounded-xs bg-[#1A1A1A] text-white"
                >
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </span>
              </h2>
              <p className="text-[14px] text-[#736E67] mt-1">
                Real client feedback, rituals &amp; unedited glow stories
              </p>
            </div>

            {/* Small Manual Arrows (Desktop Top-Right + Overlaid Side Arrows) */}
            {items.length > 1 && (
              <div className="hidden sm:flex items-center gap-1.5 absolute right-0 bottom-0">
                <button
                  type="button"
                  onClick={() => slideByCard("left")}
                  aria-label="Previous Maysha Shorts"
                  className="w-8 h-8 rounded-full bg-white border border-[#E8E3DA] hover:border-[#1A1A1A] flex items-center justify-center text-[#1A1A1A] shadow-2xs transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => slideByCard("right")}
                  aria-label="Next Maysha Shorts"
                  className="w-8 h-8 rounded-full bg-white border border-[#E8E3DA] hover:border-[#1A1A1A] flex items-center justify-center text-[#1A1A1A] shadow-2xs transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Horizontal 9:16 Carousel Track */}
          <div className="relative group/carousel">
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => slideByCard("left")}
                  aria-label="Scroll shorts left"
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1A1A1A] border border-[#E8E3DA] shadow-md flex items-center justify-center transition-all opacity-90 sm:opacity-0 sm:group-hover/carousel:opacity-100 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => slideByCard("right")}
                  aria-label="Scroll shorts right"
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1A1A1A] border border-[#E8E3DA] shadow-md flex items-center justify-center transition-all opacity-90 sm:opacity-0 sm:group-hover/carousel:opacity-100 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div
              ref={trackRef}
              className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {items.map((short, idx) => {
                const displayViews = formatViews(
                  viewsMap[short.id] ?? short.viewsCount ?? 0
                );
                return (
                  <button
                    key={short.id}
                    type="button"
                    data-short-card
                    onClick={() => handleOpenShort(idx)}
                    className="group relative shrink-0 snap-start w-[56%] sm:w-[32%] md:w-[24%] lg:w-[calc((100%-64px)/5)] aspect-[9/16] rounded-md overflow-hidden bg-[#1A1A1A] border border-[#E8E3DA] shadow-xs hover:shadow-md transition-all cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#4E5942]"
                    aria-label={`Play video: ${short.title}`}
                  >
                    {/* Lightweight Poster Thumbnail (Zero video bytes downloaded until clicked) */}
                    {short.thumbnailUrl ? (
                      <img
                        src={short.thumbnailUrl}
                        alt={short.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <video
                        src={short.videoUrl}
                        preload="metadata"
                        muted
                        playsInline
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )}

                    {/* Top-right View Count Pill */}
                    {displayViews && (
                      <div className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[11px] font-semibold">
                        <Eye className="w-3 h-3" />
                        <span>{displayViews}</span>
                      </div>
                    )}

                    {/* Center Play Trigger */}
                    <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                      <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs border border-white/30 flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#4E5942]/90">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>

                    {/* Bottom Scrim & Metadata */}
                    <div className="absolute inset-x-0 bottom-0 pt-16 pb-3.5 px-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent z-10 space-y-1.5">
                      {short.productName && (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-black/55 backdrop-blur-xs border border-white/20 text-white text-[10px] font-medium max-w-full">
                          <ShoppingBag className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{short.productName}</span>
                        </div>
                      )}
                      <p className="text-white text-[13px] sm:text-[14px] font-semibold leading-snug line-clamp-2">
                        {short.title}
                      </p>
                      {short.customerName && (
                        <p className="text-white/75 text-[11px] font-medium truncate">
                          {short.customerName}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 9:16 Vertical Shorts Video Modal Player */}
      {activeShort && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeShort.title}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setActiveIndex(null)}
        >
          {/* Prev / Next Navigation Arrows Outside Video */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenShort(
                    (activeIndex - 1 + items.length) % items.length
                  );
                }}
                aria-label="Previous short"
                className="hidden sm:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenShort((activeIndex + 1) % items.length);
                }}
                aria-label="Next short"
                className="hidden sm:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* 9:16 Player Frame */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[390px] aspect-[9/16] max-h-[88vh] bg-black rounded-lg overflow-hidden shadow-2xl border border-white/15 flex flex-col justify-between"
          >
            {/* Top Controls Overlay */}
            <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between p-3 bg-gradient-to-b from-black/70 to-transparent">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  aria-label={isVideoPaused ? "Play video" : "Pause video"}
                  className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                >
                  {isVideoPaused ? (
                    <Play className="w-4 h-4 fill-current" />
                  ) : (
                    <Pause className="w-4 h-4" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close video player"
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video Element */}
            <video
              ref={videoRef}
              key={activeShort.id}
              src={activeShort.videoUrl}
              poster={activeShort.thumbnailUrl || undefined}
              autoPlay
              loop
              playsInline
              muted={isMuted}
              onClick={toggleVideoPlay}
              className="w-full h-full object-cover cursor-pointer"
            />

            {/* Bottom Info + Shop Linked Product Card */}
            <div className="absolute bottom-0 inset-x-0 z-20 p-4 pt-14 bg-gradient-to-t from-black/90 via-black/55 to-transparent space-y-2.5">
              <div>
                <p className="text-white text-[15px] font-semibold leading-snug">
                  {activeShort.title}
                </p>
                {activeShort.customerName && (
                  <p className="text-white/75 text-[12px] mt-0.5">
                    — {activeShort.customerName}
                  </p>
                )}
              </div>

              {activeShort.productSlug && activeShort.productName && (
                <Link
                  href={`/products/${activeShort.productSlug}`}
                  onClick={() => setActiveIndex(null)}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-xs bg-white/95 hover:bg-white text-[#1A1A1A] transition-colors shadow-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShoppingBag className="w-4 h-4 text-[#4E5942] shrink-0" />
                    <span className="text-[12px] font-semibold truncate">
                      {activeShort.productName}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#4E5942] shrink-0">
                    Shop <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              )}

              {/* Mobile Prev / Next Pills */}
              {items.length > 1 && (
                <div className="flex sm:hidden items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenShort(
                        (activeIndex - 1 + items.length) % items.length
                      )
                    }
                    className="px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-semibold"
                  >
                    ← Prev
                  </button>
                  <span className="text-[11px] text-white/75">
                    {activeIndex + 1} / {items.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenShort((activeIndex + 1) % items.length)
                    }
                    className="px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-semibold"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Video,
  Building,
  ExternalLink,
} from 'lucide-react';
import { PropertyImage } from '@/types';

interface PropertyMediaSliderProps {
  images: PropertyImage[];
  videoUrl?: string;
  title: string;
}

type MediaSlide =
  | { kind: 'image'; url: string; isFeatured: boolean }
  | { kind: 'video'; url: string };

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const id = u.searchParams.get('v');
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (u.pathname.startsWith('/embed/')) return url;
    }
  } catch {
    return null;
  }
  return null;
}

export function PropertyMediaSlider({
  images,
  videoUrl,
  title,
}: PropertyMediaSliderProps) {
  const slides = useMemo<MediaSlide[]>(() => {
    const validImages = (images || []).filter((img) => Boolean(img?.url?.trim()));
    // Place featured (isCover) image first
    const sorted = [...validImages].sort(
      (a, b) => Number(Boolean(b.isCover)) - Number(Boolean(a.isCover))
    );

    const list: MediaSlide[] = sorted.map((img) => ({
      kind: 'image',
      url: img.url,
      isFeatured: Boolean(img.isCover),
    }));

    if (videoUrl?.trim()) {
      list.push({ kind: 'video', url: videoUrl.trim() });
    }

    return list;
  }, [images, videoUrl]);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const activeSlide = slides[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  if (slides.length === 0) {
    return (
      <div className="mt-8 flex h-80 items-center justify-center rounded-3xl bg-slate-100 text-slate-400 dark:bg-slate-800">
        <Building className="h-12 w-12" />
      </div>
    );
  }

  const youtubeEmbed =
    activeSlide?.kind === 'video' ? getYouTubeEmbedUrl(activeSlide.url) : null;
  const isDirectVideo =
    activeSlide?.kind === 'video' &&
    /\.(mp4|webm|mov|ogg)(\?|$)/i.test(activeSlide.url);

  return (
    <div className="mt-8 space-y-3">
      {/* Main Slider Viewport */}
      <div className="relative h-[320px] w-full overflow-hidden rounded-3xl bg-slate-950 sm:h-[440px]">
        {activeSlide.kind === 'image' ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={activeSlide.url}
            alt={`${title} - ${safeIndex + 1}`}
            className="h-full w-full object-cover"
          />
        ) : youtubeEmbed ? (
          <iframe
            src={youtubeEmbed}
            title={`${title} Video`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : isDirectVideo || activeSlide.url.includes('/uploads/') || activeSlide.url.includes('.r2.dev/') ? (
          <video
            src={activeSlide.url}
            controls
            className="h-full w-full bg-black object-contain"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Video className="h-12 w-12 text-[#D4AF37]" />
            <p className="text-sm font-semibold">Property Video Tour</p>
            <a
              href={activeSlide.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1A7A3A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              <ExternalLink className="h-4 w-4" />
              Watch Video
            </a>
          </div>
        )}

        {/* Featured / Video Badge (Top Left) */}
        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2">
          {activeSlide.kind === 'image' && activeSlide.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-3 py-1 text-[11px] font-extrabold text-[#0B192C] shadow">
              <Star className="h-3 w-3 fill-[#0B192C]" />
              Featured Image
            </span>
          )}
          {activeSlide.kind === 'video' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0B192C]/90 px-3 py-1 text-[11px] font-bold text-white shadow backdrop-blur">
              <Video className="h-3.5 w-3.5 text-[#D4AF37]" />
              Video Tour
            </span>
          )}
        </div>

        {/* Counter Pill (Top Right) */}
        <div className="pointer-events-none absolute top-4 right-4 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white backdrop-blur">
          {safeIndex + 1} / {slides.length}
        </div>

        {/* Prev / Next Controls */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition hover:bg-white"
              aria-label="Previous media"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition hover:bg-white"
              aria-label="Next media"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {slides.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {slides.map((slide, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                  active
                    ? 'border-[#1A7A3A] ring-2 ring-[#1A7A3A]/30'
                    : 'border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-700'
                }`}
              >
                {slide.kind === 'image' ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.url}
                      alt={`${title} thumb ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {slide.isFeatured && (
                      <span className="absolute top-1 left-1 rounded bg-[#D4AF37] px-1 py-0.5 text-[8px] font-extrabold uppercase text-[#0B192C]">
                        Featured
                      </span>
                    )}
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#0B192C] text-white">
                    <Video className="h-4 w-4 text-[#D4AF37]" />
                    <span className="text-[10px] font-bold">Video</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BOOK_IMAGES, CAROUSEL_INTERVAL_MS } from "@/lib/constants";

export const BookCarousel = memo(function BookCarousel() {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isHovered = useRef(false);
  const isVisible = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      isVisible.current = entry.isIntersecting;
    });
    if (containerRef.current) observer.observe(containerRef.current);

    const timer = setInterval(() => {
      if (isHovered.current || !isVisible.current || document.hidden) return;
      setActiveSlide((prev) => (prev + 1) % BOOK_IMAGES.length);
    }, CAROUSEL_INTERVAL_MS);

    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full"
      onMouseEnter={() => { isHovered.current = true; }}
      onMouseLeave={() => { isHovered.current = false; }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Book preview gallery"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] bg-ink shadow-2xl shadow-ink/30 ring-1 ring-black/5">
        <div
          className="flex h-full w-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {BOOK_IMAGES.map((img, idx) => (
            <div key={idx} className="relative min-w-full h-full shrink-0">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                className="object-cover select-none"
                priority={idx === 0}
              />
            </div>
          ))}
        </div>
      </div>

      <div
        className="mt-4 flex items-center justify-center gap-2"
        role="tablist"
        aria-label="Slides"
      >
        {BOOK_IMAGES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={activeSlide === idx}
            aria-label={`View slide ${idx + 1}`}
            onClick={() => setActiveSlide(idx)}
            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              activeSlide === idx
                ? "w-6 bg-brass-deep"
                : "w-2.5 bg-ink/15 hover:bg-ink/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
});

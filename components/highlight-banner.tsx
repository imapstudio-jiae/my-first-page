"use client";

import { useState, useEffect, useCallback, useRef, type TouchEvent } from "react";
import { HIGHLIGHT_SLIDES } from "@/data/highlights";

export default function HighlightBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const total = HIGHLIGHT_SLIDES.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    setIsPaused(true);
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    setIsPaused(false);
    if (!touchStartRef.current || e.changedTouches.length !== 1) {
      touchStartRef.current = null;
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (total > 1 && Math.abs(deltaX) >= 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  const handleTouchCancel = () => {
    setIsPaused(false);
    touchStartRef.current = null;
  };

  // 3초마다 자동 슬라이드 전환 (마우스 호버 시 일시 정지)
  useEffect(() => {
    if (total <= 1 || isPaused) return;

    const timer = setInterval(() => {
      goToNext();
    }, 3000);

    return () => clearInterval(timer);
  }, [total, isPaused, goToNext, currentIndex]);

  if (total === 0) return null;

  const formatNum = (num: number) => String(num).padStart(2, "0");

  return (
    <div
      data-swipe-ignore="true"
      className="relative w-full h-[340px] sm:h-[420px] md:h-[460px] rounded-3xl overflow-hidden border border-[var(--border-subtle)] shadow-lg bg-[var(--primary-dark)] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      role="region"
      aria-roledescription="carousel"
      aria-label="이달의 하이라이트 큐레이션"
    >
      {/* 슬라이드 이미지 & 텍스트 레이어 */}
      {HIGHLIGHT_SLIDES.map((slide, idx) => {
        const isActive = idx === currentIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center"
            />

            {/* 가독성을 위한 부드러운 그라데이션 오버레이 */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />

            {/* 좌측 하단 큐레이션 정보 */}
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 md:p-12 text-left">
              <div className="max-w-2xl space-y-2.5 sm:space-y-3">
                <span className="inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wide bg-[var(--accent)] text-white shadow-xs">
                  {slide.label}
                </span>
                <h2 className="font-serif-luxury text-xl sm:text-3xl lg:text-[34px] font-bold text-white leading-snug tracking-tight drop-shadow-xs">
                  {slide.title}
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-white/90 leading-relaxed">
                  {slide.subtitle}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {/* 좌우 화살표 컨트롤 (<, >) */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="이전 슬라이드"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/35 hover:bg-black/60 text-white backdrop-blur-sm border border-white/25 flex items-center justify-center text-base sm:text-lg transition-all cursor-pointer"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="다음 슬라이드"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/35 hover:bg-black/60 text-white backdrop-blur-sm border border-white/25 flex items-center justify-center text-base sm:text-lg transition-all cursor-pointer"
          >
            ›
          </button>
        </>
      )}

      {/* 우측 하단 페이지 표시 (예: 01 / 03) & 인디케이터 */}
      {total > 1 && (
        <div className="absolute right-5 bottom-5 sm:right-8 sm:bottom-8 z-20 flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5">
            {HIGHLIGHT_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`${idx + 1}번 슬라이드로 이동`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === currentIndex
                    ? "w-6 bg-white"
                    : "w-1.5 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          <div className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-sm border border-white/20 text-white text-[11px] sm:text-xs font-semibold tabular-nums tracking-wider">
            {formatNum(currentIndex + 1)} / {formatNum(total)}
          </div>
        </div>
      )}
    </div>
  );
}


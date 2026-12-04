"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ARCHIVE_ITEMS, ArchiveItem } from "@/data/archive";
import { SITE_CONFIG } from "@/data/site-config";

export default function ArchiveSection() {
  const [selectedVideo, setSelectedVideo] = useState<ArchiveItem | null>(null);

  // ESC 키로 유튜브 모달 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedVideo(null);
      }
    };
    if (selectedVideo) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [selectedVideo]);

  // 대표 활동 영상/글 4개만 단정한 2x2 그리드로 노출
  const featuredItems = ARCHIVE_ITEMS.slice(0, 4);

  const handleCardClick = (item: ArchiveItem) => {
    if (item.type === "youtube") {
      setSelectedVideo(item);
    } else if (item.blogUrl) {
      window.open(item.blogUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section id="archive" className="py-16 sm:py-24 bg-white">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-main)] font-serif-luxury">
            아카이브
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            IMAP Studio의 기타리스트와 강사진의 연주영상, 이들이 만드는 크고 작은 무대와 활동, 그리고 일상 속 생각들을 모았습니다.
          </p>
        </div>

        {/* Representative 2x2 Grid (4 items) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredItems.map((item) => {
            const thumbUrl =
              item.thumbnail ||
              (item.youtubeId
                ? `https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg`
                : "/jistage_hero.jpg");

            return (
              <article
                key={item.id}
                onClick={() => handleCardClick(item)}
                className="group flex flex-col justify-between p-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--primary)]/50 hover:shadow-lg transition-all duration-300 cursor-pointer"
              >
                <div>
                  {/* Clean Thumbnail without overlapping top badges */}
                  <div className="relative mb-4 aspect-video rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-stone-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95 group-hover:opacity-100"
                    />

                    {/* Play / Open Overlay Button */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/15 group-hover:bg-black/30 transition-colors">
                      {item.type === "youtube" ? (
                        <div className="w-12 h-12 rounded-full bg-white/95 text-[#E11D48] flex items-center justify-center text-lg shadow-lg group-hover:scale-110 transition-transform">
                          ▶
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white/95 text-[#03C75A] flex items-center justify-center font-black text-sm shadow-lg group-hover:scale-110 transition-transform">
                          N
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Title */}
                  <h2 className="text-base font-bold text-[var(--text-main)] mb-2 leading-snug group-hover:text-[var(--primary)] transition-colors font-serif-luxury line-clamp-2">
                    {item.title}
                  </h2>

                  {/* Short Description */}
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2 mb-4">
                    {item.description}
                  </p>
                </div>

                {/* Date & Action Link */}
                <div className="pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-subtle)] shrink-0">{item.date}</span>
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <span className="font-semibold text-[var(--primary)] flex items-center gap-1 whitespace-nowrap">
                      {item.type === "youtube" ? "영상 재생 ▸" : "글 보기 ↗"}
                    </span>
                    <Link
                      href={`/archive/${item.id}`}
                      onClick={(e) => e.stopPropagation()}
                      title="이 기록만 따로 보기"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-white px-2.5 py-1 font-semibold text-[var(--text-muted)] hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                    >
                      <span>{item.type === "youtube" ? "영상 페이지" : "글 페이지"}</span>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* 하단 통합 채널 버튼: 유튜브 / 네이버 블로그 각 1개씩만 배치 */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <a
            href={SITE_CONFIG.social.youtube.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] hover:bg-[var(--primary-light)] text-[var(--text-main)] transition-all shadow-2xs cursor-pointer"
          >
            <span>유튜브 채널 더보기</span>
            <span>↗</span>
          </a>
          <a
            href={SITE_CONFIG.social.naverBlog.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] hover:bg-[var(--primary-light)] text-[var(--text-main)] transition-all shadow-2xs cursor-pointer"
          >
            <span>네이버 블로그 더보기</span>
            <span>↗</span>
          </a>
        </div>
      </div>

      {/* YOUTUBE VIDEO POPUP MODAL */}
      {selectedVideo &&
        selectedVideo.youtubeId &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            data-swipe-ignore="true"
            role="dialog"
            aria-modal="true"
            aria-label={selectedVideo.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fadeIn"
            style={{ backgroundColor: "rgba(18, 28, 25, 0.78)" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedVideo(null);
            }}
          >
            <div className="w-full max-w-3xl my-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-main)] shadow-2xl overflow-hidden">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-[var(--border-subtle)] bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#E11D48] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    ▶
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[var(--text-main)] font-serif-luxury truncate max-w-md sm:max-w-xl">
                    {selectedVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm text-[var(--text-subtle)] hover:text-[var(--text-main)] hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
                  aria-label="닫기"
                >
                  ✕
                </button>
              </div>

              {/* Embedded YouTube Player */}
              <div className="relative w-full pt-[56.25%] bg-black">
                <iframe
                  key={selectedVideo.youtubeId}
                  src={`https://www.youtube.com/embed/${selectedVideo.youtubeId}?autoplay=1&playsinline=1&rel=0`}
                  title={selectedVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0 block"
                />
              </div>

              {/* Modal Footer */}
              <div className="p-6 bg-white space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-subtle)]">
                    <span>{selectedVideo.date}</span>
                    <span>•</span>
                    <span>JI.Stage Archive</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {selectedVideo.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-xs text-[var(--text-subtle)]">
                    유튜브에서 전체 영상을 감상해 보세요
                  </span>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setSelectedVideo(null)}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-main)] cursor-pointer"
                    >
                      닫기
                    </button>
                    <a
                      href={
                        selectedVideo.youtubeUrl ||
                        `https://www.youtube.com/watch?v=${selectedVideo.youtubeId}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#E11D48] hover:bg-[#BE123C] text-white shadow-xs transition-all cursor-pointer"
                    >
                      <span>유튜브로 이동하여 보기</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

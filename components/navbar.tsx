"use client";

import { useState, useEffect, useRef } from "react";
import { SITE_CONFIG, type PageTab } from "@/data/site-config";

interface NavbarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
}

export default function Navbar({ activeTab, onSelectTab }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 활성 메뉴가 바뀔 때 모바일 가로 스크롤 메뉴바를 해당 탭 중앙으로 자동 동기화
  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || navEl.scrollWidth <= navEl.clientWidth) return;

    const activeBtn = navEl.querySelector<HTMLButtonElement>(
      `button[data-tab="${activeTab}"]`
    );
    if (!activeBtn) return;

    const navRect = navEl.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const targetLeft =
      navEl.scrollLeft +
      (btnRect.left - navRect.left) -
      (navRect.width - btnRect.width) / 2;

    navEl.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, [activeTab]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-[var(--bg-main)]/95 backdrop-blur-md shadow-xs border-b border-[var(--border-subtle)]"
          : "bg-[var(--bg-main)]/90 backdrop-blur-sm border-b border-[var(--border-subtle)]/70"
      }`}
    >
      {/* 1단: 좌측 브랜드 로고(심볼 + 굵은 타이틀, 클릭 불가) + 가운데 여백 + 우측 CTA 버튼 */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 h-12 sm:h-[52px] flex items-center justify-between gap-3">
        {/* 좌측: 브랜드 심볼 & 타이틀 (클릭 불가 단순 텍스트, cursor: default, 호버 애니메이션 없음) */}
        <div className="flex items-center gap-2.5 shrink-0 cursor-default select-none">
          {/* 파비콘과 통일된 프리즘 JI. 심볼 아이콘 */}
          <span
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden border border-[var(--border-subtle)] flex items-center justify-center shrink-0 shadow-2xs"
            aria-hidden="true"
          >
            <svg className="w-full h-full" viewBox="0 0 64 64">
              <rect width="64" height="64" fill="#E5E7EB" />
              <path d="M26.5 13C33 21 36.2 29 36.2 34.5L26.5 46Z" fill="#9BA4C4" fillOpacity="0.42" />
              <path d="M23 44.5C23 33.5 30 26.5 39.2 26.5V33C32 33 27.5 37.8 26.5 44.5Z" fill="#C4C9E0" fillOpacity="0.52" />
              <polygon points="20.5,18 26.5,13 26.5,48 20.5,48" fill="#374151" />
              <polygon points="26.5,13 31.5,17.5 26.5,48" fill="#6B7280" fillOpacity="0.78" />
              <path d="M39.2 26.5H45.6C45.6 41.2 35 50.2 18 50.2V44.2C31 44.2 39.2 37.5 39.2 26.5Z" fill="#4A7C9B" fillOpacity="0.85" />
              <circle cx="42.4" cy="19" r="3.8" fill="#2E1065" />
            </svg>
          </span>

          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
            <span className="font-serif-luxury font-extrabold text-lg sm:text-[22px] tracking-tight text-[var(--text-main)] leading-none">
              JI<span className="text-[var(--accent)] font-black">.</span>Stage
            </span>
            <span className="font-serif-luxury text-[10px] sm:text-[13px] tracking-wide text-[var(--text-muted)] sm:text-[#252D42] font-semibold sm:font-bold leading-none mt-0.5 sm:mt-0">
              <span className="hidden sm:inline">| </span>by IMAP Studio
            </span>
          </div>
        </div>

        {/* 우측: 모브랜드 IMAP Studio 바로가기 단독 버튼 */}
        <div className="flex items-center shrink-0">
          <a
            href={SITE_CONFIG.imapStudioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold border border-[var(--border-strong)] bg-white/85 text-[var(--primary-dark)] hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)] transition-all duration-200 shadow-2xs hover:shadow-xs whitespace-nowrap"
          >
            <span>IMAP Studio ↗</span>
          </a>
        </div>
      </div>

      {/* 2단: 긴 가로 구분선 아래 7개 메인 메뉴바 */}
      <div className="w-full border-t border-[var(--border-subtle)]/75 bg-white/60">
        <nav
          ref={navRef}
          data-swipe-ignore="true"
          aria-label="주요 메뉴"
          className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 flex items-center justify-start sm:justify-center gap-4 sm:gap-7 md:gap-10 overflow-x-auto"
        >
          {SITE_CONFIG.navItems.map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                data-tab={item.tab}
                onClick={() => onSelectTab(item.tab)}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-2.5 text-sm sm:text-[15px] tracking-tight transition-colors duration-200 cursor-pointer whitespace-nowrap border-b-2 ${
                  isActive
                    ? "border-[var(--accent)] text-[var(--primary-dark)] font-bold"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--primary)] font-medium"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { SITE_CONFIG, type PageTab } from "@/data/site-config";
import { openInquiryModal } from "./inquiry-modal";
import { openB2BInquiryModal } from "./b2b-inquiry-modal";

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
          {/* 선율과 움직임을 상징하는 미니멀 심볼 아이콘 */}
          <span
            className="w-7 h-7 rounded-lg bg-[var(--primary-light)] border border-[var(--primary-border)] text-[var(--primary)] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 15c3-5 6-5 9 0s6 5 9 0" />
              <path d="M12 15V5l5-1.5v5.5" />
              <circle cx="15.5" cy="10" r="1.5" fill="currentColor" stroke="none" />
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

        {/* 우측: 핵심 2종 CTA 버튼 */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openInquiryModal("독서 앙상블 / 문화 프로그램 참여")}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border border-[var(--border-strong)] bg-white hover:bg-[var(--primary-light)] text-[var(--text-main)] transition-all duration-200 shadow-2xs active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>프로그램 신청</span>
          </button>

          <button
            type="button"
            onClick={() => openB2BInquiryModal()}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-all duration-200 shadow-xs hover:shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>출강 · 공간 제휴 문의</span>
          </button>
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

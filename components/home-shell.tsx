"use client";

import { useState, useRef, useEffect, useCallback, type TouchEvent } from "react";
import Link from "next/link";
import { SITE_CONFIG, type PageTab } from "@/data/site-config";
import Navbar from "./navbar";
import Footer from "./footer";
import InquiryModal, { openInquiryModal } from "./inquiry-modal";
import B2BInquiryModal, { openB2BInquiryModal } from "./b2b-inquiry-modal";
import InquiryTriggerButton from "./inquiry-trigger-button";
import ArchiveSection from "./archive-section";
import B2BInquiryForm from "./b2b-inquiry-form";
import HighlightBanner from "./highlight-banner";
import { NOTICE_ITEMS, type NoticeBadgeTone } from "@/data/notices";
import { FAQ_ITEMS } from "@/data/faq";
import { CLASS_ITEMS, HOST_INFO, STUDIO_INFO } from "@/data/classes";

type SlideDirection = "next" | "prev" | "fade";

const MOBILE_MAX_WIDTH = 768;
const SWIPE_THRESHOLD_PX = 60;

const SWIPE_TRANSITION_CLASSES: Record<SlideDirection, string> = {
  next: "animate-slideInRight",
  prev: "animate-slideInLeft",
  fade: "animate-fadeIn",
};

/**
 * 캐러셀·가로 스크롤 컨테이너·입력 폼 등 자체 제스처를 가지는 영역인지 판별합니다.
 */
function isInsideSwipeIgnoredElement(
  target: EventTarget | null,
  boundary: HTMLElement
): boolean {
  if (!(target instanceof Node)) return false;

  let el: HTMLElement | null =
    target instanceof HTMLElement ? target : target.parentElement;

  while (el && el !== boundary) {
    if (
      el.dataset.swipeIgnore === "true" ||
      el.getAttribute("aria-roledescription") === "carousel"
    ) {
      return true;
    }

    const tagName = el.tagName;
    if (
      tagName === "INPUT" ||
      tagName === "TEXTAREA" ||
      tagName === "SELECT" ||
      tagName === "IFRAME" ||
      tagName === "VIDEO" ||
      tagName === "AUDIO" ||
      el.isContentEditable
    ) {
      return true;
    }

    const overflowX = window.getComputedStyle(el).overflowX;
    if (
      (overflowX === "auto" || overflowX === "scroll") &&
      el.scrollWidth > el.clientWidth + 2
    ) {
      return true;
    }

    el = el.parentElement;
  }

  return false;
}

/**
 * 공지 본문에 적힌 http(s) 주소를 누를 수 있는 링크로 보여 줍니다.
 */
function renderNoticeText(text: string) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, idx) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={idx}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-[var(--accent-hover)] underline underline-offset-2 break-all hover:text-[var(--accent)]"
      >
        {part}
      </a>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

const NOTICE_BADGE_STYLES: Record<NoticeBadgeTone, string> = {
  indigo: "bg-[var(--primary-light)] text-[var(--primary)] border-[var(--primary-border)]",
  violet: "bg-[var(--accent-light)] text-[var(--accent)] border-[var(--accent-border)]",
  mint: "bg-[var(--mint-light)] text-[var(--secondary)] border-[var(--mint-border)]",
  sky: "bg-[var(--sky-light)] text-[var(--sky)] border-[var(--sky-border)]",
};

export default function HomeShell() {
  const [activeTab, setActiveTab] = useState<PageTab>("home");
  const [slideDirection, setSlideDirection] = useState<SlideDirection>("fade");
  const [swipeToastLabel, setSwipeToastLabel] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [openNoticeId, setOpenNoticeId] = useState<string | null>(
    NOTICE_ITEMS[0]?.id ?? null
  );

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (swipeToastTimerRef.current) {
        clearTimeout(swipeToastTimerRef.current);
      }
    };
  }, []);

  // 주소의 쿼리(?tab=notice)·해시(#notice)로 특정 탭을 바로 열 수 있게 한다.
  // 서버 렌더 결과와 어긋나지 않도록 마운트 이후에만 window를 읽는다.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const TAB_ALIASES: Record<string, PageTab> = {
      home: "home",
      about: "about",
      classes: "classes",
      b2b: "b2b",
      notice: "notices",
      notices: "notices",
      news: "notices",
      archive: "archive",
      faq: "faq",
    };

    const params = new URLSearchParams(window.location.search);
    const requestedTab = params.get("tab");
    const requestedNotice = params.get("notice");
    const hash = window.location.hash.replace(/^#/, "");

    const resolvedTab = TAB_ALIASES[(requestedTab ?? hash).toLowerCase()];
    if (resolvedTab && resolvedTab !== "home") {
      setSlideDirection("fade");
      setActiveTab(resolvedTab);
    }

    if (requestedNotice && NOTICE_ITEMS.some((item) => item.id === requestedNotice)) {
      setOpenNoticeId(requestedNotice);
    }
  }, []);

  const navigateToTab = useCallback(
    (tab: PageTab, direction?: SlideDirection, showSwipeFeedback = false) => {
      if (tab !== activeTab) {
        let resolvedDirection: SlideDirection = direction ?? "fade";
        if (!direction) {
          const currentIndex = SITE_CONFIG.navItems.findIndex(
            (item) => item.tab === activeTab
          );
          const nextIndex = SITE_CONFIG.navItems.findIndex(
            (item) => item.tab === tab
          );
          if (currentIndex !== -1 && nextIndex !== -1) {
            resolvedDirection = nextIndex > currentIndex ? "next" : "prev";
          }
        }
        setSlideDirection(resolvedDirection);
        setActiveTab(tab);
      }

      if (showSwipeFeedback) {
        const matched = SITE_CONFIG.navItems.find((item) => item.tab === tab);
        if (matched) {
          setSwipeToastLabel(matched.label);
          if (swipeToastTimerRef.current) {
            clearTimeout(swipeToastTimerRef.current);
          }
          swipeToastTimerRef.current = setTimeout(() => {
            setSwipeToastLabel(null);
          }, 1300);
        }
      }

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [activeTab]
  );

  const handleSelectTab = useCallback(
    (tab: PageTab) => {
      navigateToTab(tab);
    },
    [navigateToTab]
  );

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (
      typeof window === "undefined" ||
      window.innerWidth > MOBILE_MAX_WIDTH ||
      document.body.style.overflow === "hidden" ||
      e.touches.length !== 1 ||
      isInsideSwipeIgnoredElement(e.target, e.currentTarget)
    ) {
      touchStartRef.current = null;
      return;
    }

    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    if (!touchStartRef.current) return;

    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (
      typeof window === "undefined" ||
      window.innerWidth > MOBILE_MAX_WIDTH ||
      document.body.style.overflow === "hidden" ||
      e.touches.length > 0 ||
      e.changedTouches.length !== 1
    ) {
      return;
    }

    const endTouch = e.changedTouches[0];
    const deltaX = endTouch.clientX - start.x;
    const deltaY = endTouch.clientY - start.y;

    // 가로 이동 거리가 세로 이동 거리보다 뚜렷하게 크고 최소 60px 이상일 때만 전환
    if (
      Math.abs(deltaX) < SWIPE_THRESHOLD_PX ||
      Math.abs(deltaX) <= Math.abs(deltaY) * 1.2
    ) {
      return;
    }

    const navItems = SITE_CONFIG.navItems;
    const currentIndex = navItems.findIndex((item) => item.tab === activeTab);
    if (currentIndex === -1 || navItems.length <= 1) return;

    const isNext = deltaX < 0;
    const nextIndex = isNext
      ? (currentIndex + 1) % navItems.length
      : (currentIndex - 1 + navItems.length) % navItems.length;
    const nextItem = navItems[nextIndex];

    navigateToTab(nextItem.tab, isNext ? "next" : "prev", true);
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  const transitionClass = SWIPE_TRANSITION_CLASSES[slideDirection];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] relative overflow-hidden">
      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main
        className="flex-1 relative z-10 overflow-x-clip"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        <div key={activeTab} className={transitionClass}>
        {/* ========================================================= */}
        {/* VIEW 1: 홈 (여백이 돋보이는 간결한 히어로 + 3단 핵심 카드) */}
        {/* ========================================================= */}
        {activeTab === "home" && (
          <>
            {/* HERO SECTION */}
            <section className="pt-12 pb-16 sm:pt-16 sm:pb-20">
              <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-6">
                <h1 className="font-serif-luxury text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-[var(--text-main)] leading-[1.25] max-w-4xl mx-auto text-balance">
                  당신 안의 감각과 이야기가 깨어나는 곳
                </h1>

                <p className="text-sm sm:text-base text-[var(--text-muted)] font-normal max-w-2xl mx-auto leading-relaxed">
                  배우고 느끼고 나누며 나만의 이야기를 만들어가는 곳
                </p>

                {/* 이달의 하이라이트 큐레이션 슬라이드 배너 */}
                <div className="!mt-9">
                  <HighlightBanner />
                </div>
              </div>
            </section>

            {/* 히어로 바로 아래: 3단 핵심 카드 */}
            <section className="pb-16 sm:pb-24">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                  {/* 카드 1: 소모임 & 레슨 */}
                  <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[var(--border-subtle)] flex flex-col justify-between space-y-5 hover:border-[var(--primary)] hover:shadow-xl transition-all shadow-sm">
                    <div className="space-y-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/card_lesson.jpg"
                        alt="소모임 & 레슨"
                        className="w-full aspect-[5/4] object-cover rounded-2xl border border-[var(--border-subtle)]/50"
                      />
                      <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)]">
                        소모임 &amp; 레슨
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        아늑한 공간에서 소수로 깊게 배우고 나누는 기타 레슨, 스트레칭, 취향 소모임
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[var(--border-subtle)]/60">
                      <button
                        type="button"
                        onClick={() => handleSelectTab("classes")}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors cursor-pointer"
                      >
                        <span>클래스 일정 보기</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>

                  {/* 카드 2: 이야기가 있는 연주 */}
                  <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[var(--border-subtle)] flex flex-col justify-between space-y-5 hover:border-[var(--primary)] hover:shadow-xl transition-all shadow-sm">
                    <div className="space-y-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/card_story.jpg"
                        alt="이야기가 있는 연주"
                        className="w-full aspect-[5/4] object-cover rounded-2xl border border-[var(--border-subtle)]/50"
                      />
                      <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)]">
                        이야기가 있는 연주
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        책 한 권의 문장과 어쿠스틱 기타 연주, 가벼운 움직임이 어우러지는 힐링 시간
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[var(--border-subtle)]/60">
                      <button
                        type="button"
                        onClick={() => handleSelectTab("classes")}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors cursor-pointer"
                      >
                        <span>프로그램 살펴보기</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>

                  {/* 카드 3: 도서관 · 기업 · 공간 출강 */}
                  <div className="p-6 sm:p-7 rounded-3xl bg-white border-2 border-[var(--accent)]/70 flex flex-col justify-between space-y-5 hover:border-[var(--accent)] hover:shadow-xl transition-all shadow-md">
                    <div className="space-y-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/card_b2b.jpg"
                        alt="도서관 · 기업 · 공간 출강"
                        className="w-full aspect-[5/4] object-cover rounded-2xl border border-[var(--border-subtle)]/50"
                      />
                      <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)]">
                        도서관 · 기업 · 공간 출강
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        검증된 전문 강사진이 기관과 공간의 성격에 맞춰 직접 찾아가는 특강 및 정기 레슨
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleSelectTab("b2b")}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-all shadow-xs cursor-pointer"
                      >
                        <span>출강 · 제휴 문의</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 호스트 소개 및 공간 위치 안내 + 모브랜드 IMAP Studio 연결 섹션 */}
            <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-main)]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="max-w-2xl mb-10 space-y-3">
                  <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[var(--text-main)] tracking-tight">
                    호스트 소개 &amp; 공간 위치 안내
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    아늑한 공간에서의 배움과 나눔을 바탕으로 더 많은 일상에 다정한 예술을 연결하는 호스트와 공간을 소개합니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                  {/* 좌측: 호스트 소개 */}
                  <div className="p-8 rounded-3xl bg-white border border-[var(--border-subtle)] flex flex-col justify-between space-y-6 shadow-xs">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-[var(--border-subtle)] shadow-sm shrink-0 bg-[var(--bg-subtle)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={HOST_INFO.image}
                          alt={`JI.Stage ${HOST_INFO.name} 프로필`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-serif-luxury text-2xl font-bold text-[var(--text-main)]">
                          {HOST_INFO.name}
                        </h3>
                        <p className="text-xs sm:text-sm font-medium text-[var(--primary)]">
                          {HOST_INFO.role}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="font-serif-luxury text-base sm:text-lg font-bold text-[var(--text-main)] leading-relaxed">
                        &ldquo;{HOST_INFO.quote}&rdquo;
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-loose">
                        {HOST_INFO.bio}
                      </p>
                    </div>
                  </div>

                  {/* 우측: 공간 위치 & 이용 안내 */}
                  <div className="p-8 rounded-3xl bg-white border border-[var(--border-subtle)] flex flex-col justify-between space-y-6 shadow-xs">
                    <div>
                      <h3 className="font-serif-luxury text-2xl font-bold text-[var(--text-main)]">
                        공간 위치 및 이용 안내
                      </h3>
                    </div>

                    <div className="space-y-3.5 text-xs sm:text-sm text-[var(--text-muted)]">
                      <div className="p-4 rounded-2xl bg-[var(--bg-main)]/55 border border-[var(--border-subtle)] space-y-1">
                        <p className="font-bold text-[var(--text-main)]">📍 공간 위치</p>
                        <p className="leading-relaxed">{STUDIO_INFO.address}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--bg-main)]/55 border border-[var(--border-subtle)] space-y-1">
                        <p className="font-bold text-[var(--text-main)]">🏡 운영 방식</p>
                        <p className="leading-relaxed">{STUDIO_INFO.mode}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--bg-main)]/55 border border-[var(--border-subtle)] space-y-1">
                        <p className="font-bold text-[var(--text-main)]">🕰️ 운영 시간</p>
                        <p className="leading-relaxed">{STUDIO_INFO.hours}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 하단 연결 배너: 모브랜드 IMAP Studio 안내 카드 */}
                <div className="mt-8 p-7 sm:p-9 rounded-3xl bg-white border border-[var(--primary-border)]/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <h3 className="font-serif-luxury text-xl sm:text-2xl font-bold text-[var(--text-main)] tracking-tight">
                      음악 교육과 연습의 공간, IMAP Studio
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      전문 악기 레슨부터 녹음 믹싱·마스터링, 영상 촬영·편집, 공연 기획까지, JI.Stage의 든든한 기반이 되는 IMAP 스튜디오를 만나보세요.
                    </p>
                  </div>
                  <a
                    href={SITE_CONFIG.imapStudioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold border border-[var(--primary-border)] bg-[var(--primary-light)]/60 text-[var(--primary-dark)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-all duration-200 shadow-2xs shrink-0 whitespace-nowrap"
                  >
                    <span>IMAP 스튜디오 둘러보기</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: [클래스 안내] 페이지 (라인업 4종) */}
        {/* ========================================================= */}
        {activeTab === "classes" && (
          <>
            <section className="py-16 sm:py-24 bg-white">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="max-w-2xl mb-14 space-y-3">
                  <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[var(--text-main)] tracking-tight">
                    일상의 감각을 깨우는 JI.Stage 클래스
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    기타솔로나 합주를 배우고 음악과 문장, 건강한 움직임으로 일상의 리듬을 찾는 프로그램입니다.
                  </p>
                </div>

                {/* 초대 무대 소개 밴드 */}
                <div className="mb-10 sm:mb-12 grid grid-cols-1 lg:grid-cols-5 rounded-3xl overflow-hidden border border-[var(--border-subtle)] bg-white shadow-xs">
                  <figure className="relative aspect-[3/2] sm:aspect-[16/10] lg:col-span-3 lg:aspect-auto lg:min-h-[320px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/photos/salon-stage.jpg"
                      alt="피아노 곁에서 클래식 기타로 듀엣 연주를 하는 김지애"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  </figure>
                  <div className="lg:col-span-2 p-7 sm:p-9 flex flex-col justify-center gap-3.5 bg-[var(--primary-light)]/45">
                    <span className="self-start inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white text-[var(--primary)] border border-[var(--primary-border)]">
                      초대 무대 · Collaboration Stage
                    </span>
                    <h2 className="font-serif-luxury text-xl sm:text-2xl font-bold text-[var(--text-main)] leading-snug">
                      배운 것을 나누는 무대
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      피아노를 배우는 학생들의 연말 발표회에 초대받아, 피아노 선생님과 기타로 호흡을 맞춘 자리입니다. 각자의 악기로 배운 것을 나누는 무대를 이어갑니다.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {CLASS_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="p-8 rounded-3xl bg-[var(--bg-main)]/45 border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[var(--primary)] hover:shadow-md transition-all"
                    >
                      <div className="space-y-4">
                        <span className="text-2xl">{item.icon}</span>
                        <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)] leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                          {item.description.split(/(알렉산더 테크닉)/g).map((part, idx) =>
                            part === "알렉산더 테크닉" ? (
                              <strong key={idx} className="font-bold text-[var(--text-main)]">
                                {part}
                              </strong>
                            ) : (
                              part
                            )
                          )}
                        </p>
                        <div className="p-3.5 rounded-2xl bg-white border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1">
                          {item.highlights.map((hl) => (
                            <p key={hl.label}>
                              • <strong>{hl.label}:</strong> {hl.text}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="pt-6 space-y-4">
                        <div className="p-3.5 rounded-2xl bg-white border border-[var(--primary-border)] text-xs text-[var(--text-main)] space-y-1.5">
                          <p className="flex items-start gap-2">
                            <span className="shrink-0">🗓️</span>
                            <span>
                              <strong>요일·시간:</strong> {item.schedule}
                            </span>
                          </p>
                          <p className="flex items-start gap-2">
                            <span className="shrink-0">💳</span>
                            <span>
                              <strong>참가비:</strong> {item.fee}
                            </span>
                          </p>
                        </div>
                        <InquiryTriggerButton
                          variant="secondary"
                          category={item.category}
                          label={item.buttonLabel}
                          className="w-full justify-center"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

          </>
        )}

        {/* ========================================================= */}
        {/* VIEW 3: [기관·기업 출강] 페이지 (진한 네이비/다크 톤 강조 박스) */}
        {/* ========================================================= */}
        {activeTab === "b2b" && (
          <>
            <section className="py-16 sm:py-24 bg-[var(--primary-dark)] text-white">
              <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
                <div className="max-w-3xl space-y-4">
                  <h1 className="font-serif-luxury text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-snug tracking-tight">
                    도서관 · 기업 · 공간 맞춤형 문화 프로그램 기획 및 출강
                  </h1>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
                    검증된 독서 지도자, 북 큐레이터, 기타 연주자, 발레·댄스 강사진이 기관과 공간의 성격에 맞춰 직접 찾아가는 특강 및 정기 레슨을 기획합니다.
                  </p>
                </div>

                {/* 4대 출강 패키지 카드 (2x2 그리드) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    {
                      icon: "📖🎸",
                      title: "북 콘서트 & 어쿠스틱 연주",
                      desc: "북 큐레이터의 책 해설과 기타 라이브 연주가 어우러진 도서관·문화공간 특화 프로그램",
                    },
                    {
                      icon: "🩰🌿",
                      title: "책과 움직임의 테라피",
                      desc: "책 속 이야기로 마음을 열고, 이완 발레·스트레칭으로 몸을 푸는 기업·기관 힐링 워크숍",
                    },
                    {
                      icon: "🎶🧘",
                      title: "음악과 움직임 : 연주 감상과 스트레칭",
                      desc: "라이브 어쿠스틱 연주를 감상하며 호흡과 스트레칭으로 긴장을 푸는 오감 리프레시 클래스",
                    },
                    {
                      icon: "🤝🎯",
                      title: "기업 복지 · 기관 동아리 정기 레슨",
                      desc: "기업 사내 동아리, 문화재단 생활예술 지원사업, 복지관 등을 위한 기타·발레·댄스·독서 다회차(10~20회) 맞춤형 정기 출강",
                    },
                  ].map((pkg) => (
                    <div
                      key={pkg.title}
                      className="p-7 sm:p-8 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-xs space-y-4 hover:bg-white/15 hover:border-white/35 transition-all"
                    >
                      <span className="inline-block text-2xl">{pkg.icon}</span>
                      <h2 className="font-serif-luxury text-xl sm:text-2xl font-bold text-white">
                        {pkg.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                        {pkg.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* 섹션 하단: 출강 · 제휴 빠른 문의 폼 */}
                <B2BInquiryForm />
              </div>
            </section>
          </>
        )}

        {/* ========================================================= */}
        {/* VIEW 4: [공지·소식] 페이지 (리스트형 게시판 + 클릭 시 상세 펼침) */}
        {/* ========================================================= */}
        {activeTab === "notices" && (
          <>
            <section className="py-16 sm:py-24 bg-white">
              <div className="max-w-4xl mx-auto px-5 sm:px-8">
                <div className="mb-12 space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--primary-border)]">
                    Notice &amp; News
                  </span>
                  <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[var(--text-main)] tracking-tight">
                    공지 · 소식
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    JI.Stage의 신규 클래스 모집, 출강 안내, 그리고 IMAP Studio 연계 무대 소식을 확인해 보세요.
                  </p>
                </div>

                {/* 게시판 리스트 */}
                <div className="border-t-2 border-[var(--primary-dark)] divide-y divide-[var(--border-subtle)]">
                  {NOTICE_ITEMS.map((notice) => {
                    const isOpen = openNoticeId === notice.id;
                    return (
                      <article key={notice.id} className="transition-colors">
                        <div
                          className={`w-full px-3 sm:px-5 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                            isOpen
                              ? "bg-[var(--bg-main)]/75"
                              : "hover:bg-[var(--bg-main)]/45"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenNoticeId(isOpen ? null : notice.id)
                            }
                            aria-expanded={isOpen}
                            className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 text-left cursor-pointer"
                          >
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 min-w-0">
                            <span
                              className={`self-start sm:self-auto shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                NOTICE_BADGE_STYLES[notice.badgeTone]
                              }`}
                            >
                              {notice.badge}
                            </span>
                            <div className="space-y-1 min-w-0">
                              <h2 className="font-serif-luxury text-sm sm:text-base font-bold text-[var(--text-main)] leading-snug">
                                {notice.title}
                              </h2>
                              <p className="text-xs text-[var(--text-subtle)] line-clamp-1">
                                {notice.summary}
                              </p>
                            </div>
                          </div>
                          </button>

                          <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
                            <span className="text-xs text-[var(--text-subtle)] tabular-nums">
                              {notice.date}
                            </span>
                            <Link
                              href={`/notices/${notice.id}`}
                              title="이 소식만 따로 보기"
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                            >
                              <span className="hidden sm:inline">소식 페이지</span>
                              <span aria-hidden="true">↗</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenNoticeId(isOpen ? null : notice.id)
                              }
                              aria-expanded={isOpen}
                              aria-label={isOpen ? "본문 접기" : "본문 펼치기"}
                              className={`w-6 h-6 rounded-full border flex items-center justify-center text-[11px] transition-transform duration-200 cursor-pointer ${
                                isOpen
                                  ? "bg-[var(--primary)] text-white border-[var(--primary)] rotate-180"
                                  : "bg-white text-[var(--text-muted)] border-[var(--border-subtle)]"
                              }`}
                            >
                              ▾
                            </button>
                          </div>
                        </div>

                        {/* 펼쳐지는 상세 본문 */}
                        {isOpen && (
                          <div className="px-4 sm:px-8 py-6 bg-[var(--bg-main)]/50 border-t border-[var(--border-subtle)]/70 space-y-5 animate-fadeIn">
                            <div className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-3xl">
                              {notice.content.map((paragraph, pIdx) =>
                                paragraph.startsWith("일시:") ? (
                                  <div
                                    key={pIdx}
                                    className="rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-3 space-y-1.5"
                                  >
                                    {paragraph.split(" / ").map((line) => {
                                      const sep = line.indexOf(":");
                                      const label =
                                        sep > -1 ? line.slice(0, sep).trim() : "";
                                      const value =
                                        sep > -1 ? line.slice(sep + 1).trim() : line;
                                      return (
                                        <p
                                          key={line}
                                          className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 text-xs sm:text-sm"
                                        >
                                          <span className="shrink-0 font-semibold text-[var(--accent-hover)] sm:w-10">
                                            {label}
                                          </span>
                                          <span className="text-[var(--text-main)] font-medium leading-relaxed">
                                            {value}
                                          </span>
                                        </p>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <p key={pIdx}>{renderNoticeText(paragraph)}</p>
                                )
                              )}
                            </div>

                            {notice.images && notice.images.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-1">
                                {notice.images.map((image) => (
                                  <figure
                                    key={image.src}
                                    className="space-y-2 min-w-0"
                                  >
                                    <img
                                      src={image.src}
                                      alt={image.alt}
                                      loading="lazy"
                                      className="block w-full h-auto rounded-xl border border-[var(--border-subtle)] bg-white shadow-2xs"
                                    />
                                    {image.caption && (
                                      <figcaption className="text-xs font-medium text-[var(--text-muted)] text-center leading-snug">
                                        {image.caption}
                                      </figcaption>
                                    )}
                                  </figure>
                                ))}
                              </div>
                            )}

                            {notice.ctaType && (
                              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                                {notice.ctaType === "b2b" ? (
                                  <button
                                    type="button"
                                    onClick={() => openB2BInquiryModal()}
                                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer shadow-2xs"
                                  >
                                    출강 · 공간 제휴 문의하기 →
                                  </button>
                                ) : notice.ctaType === "concert" ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openInquiryModal(
                                        notice.ctaSubject ??
                                          "12월 하우스 콘서트 관람 신청 / 문의"
                                      )
                                    }
                                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer shadow-2xs"
                                  >
                                    {notice.ctaLabel ??
                                      "하우스 콘서트 관람 신청 / 좌석 문의 →"}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openInquiryModal("독서 앙상블 / 문화 프로그램 참여")
                                    }
                                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors cursor-pointer shadow-2xs"
                                  >
                                    프로그램 신청 / 문의하기 →
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ========================================================= */}
        {/* VIEW 5: [아카이브] 페이지 (대표 영상/글 그리드 + 채널 더보기 버튼) */}
        {/* ========================================================= */}
        {activeTab === "archive" && <ArchiveSection />}

        {/* ========================================================= */}
        {/* VIEW 5: [스튜디오 소개] 페이지 (기획 철학 & 강사진 소개) */}
        {/* ========================================================= */}
        {activeTab === "about" && (
          <>
            {/* 상단 기획 철학 & IMAP Studio 연결 소개 */}
            <section className="py-16 sm:py-24 bg-white">
              <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-12">
                <div className="max-w-3xl space-y-5">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--primary-border)]">
                    About JI.Stage
                  </span>
                  <h1 className="font-serif-luxury text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-main)] leading-[1.4]">
                    각자의 자리에서 조용히 빛나는 좋은 예술가·전문가들과 연결하여, 바쁜 일상 속 당신이 자기만의 리듬과 감각을 되찾는 무대를 만듭니다.
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-loose">
                    JI.Stage는 오프라인 음악 스튜디오 &lsquo;IMAP Studio&rsquo;의 연주·레슨 인프라에 기반한 문화 기획 파트입니다. 음악(기타)과 움직임(발레·스트레칭), 그리고 이야기(책)가 일상 속에서 과장 없이 자연스럽게 어우러지는 시간을 기획합니다.
                  </p>
                </div>

                {/* 기획 철학 3대 축 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-7 rounded-3xl bg-[var(--primary-light)]/55 border border-[var(--primary-border)] space-y-3">
                    <span className="inline-flex w-9 h-9 rounded-xl bg-white border border-[var(--primary-border)] text-[var(--primary)] items-center justify-center text-base font-bold shadow-2xs">
                      01
                    </span>
                    <h2 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                      음악의 울림 · IMAP Studio 기반
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      오프라인 음악 스튜디오 IMAP Studio에서 다년간 쌓아온 기타 연주와 레슨 경험을 바탕으로, 입문자도 부담 없이 악기와 친해질 수 있는 기반을 마련했습니다.
                    </p>
                  </div>

                  <div className="p-7 rounded-3xl bg-[var(--accent-light)]/60 border border-[var(--accent-border)] space-y-3">
                    <span className="inline-flex w-9 h-9 rounded-xl bg-white border border-[var(--accent-border)] text-[var(--accent)] items-center justify-center text-base font-bold shadow-2xs">
                      02
                    </span>
                    <h2 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                      몸의 이완 · 호흡과 움직임
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      악기를 연습하며 힘을 줬던 부분이나 피로한 자세, 일상을 살며 굳어있던 어깨와 마음을 풀어내며, 내 몸의 신호에 귀 기울이는 시간을 제안합니다.
                    </p>
                  </div>

                  <div className="p-7 rounded-3xl bg-[var(--mint-light)]/75 border border-[var(--mint-border)] space-y-3">
                    <span className="inline-flex w-9 h-9 rounded-xl bg-white border border-[var(--mint-border)] text-[var(--secondary)] items-center justify-center text-base font-bold shadow-2xs">
                      03
                    </span>
                    <h2 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                      이야기의 연결 · 책과 사람
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      좋은 글과 음악이 만나 생각을 나누는 자리로 이어집니다. 아늑한 공간에서 둘, 셋이 시작해 도서관과 기업, 다양한 모임으로 확장합니다.
                    </p>
                  </div>
                </div>

                {/* 전시·문학과 함께하는 문화기획 밴드 */}
                <div className="grid grid-cols-1 md:grid-cols-5 rounded-3xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--accent-light)]/80">
                  <figure className="relative md:col-span-3 aspect-[4/3] sm:aspect-[3/2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/photos/gallery-performance.jpg"
                      alt="시와 그림이 걸린 전시 공간에서 기타를 연주하는 김지애"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  </figure>
                  <div className="md:col-span-2 p-7 sm:p-9 flex flex-col justify-center gap-3.5">
                    <span className="self-start inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white text-[var(--accent)] border border-[var(--accent-border)]">
                      문화기획 · Culture Program
                    </span>
                    <h2 className="font-serif-luxury text-xl sm:text-2xl font-bold text-[var(--text-main)] leading-snug">
                      전시와 문학, 음악이 만나는 자리
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      시와 그림이 걸린 공간에서 기타 연주를 곁들입니다. 전시 관람과 시낭송, 북토크에 클래식 기타 연주를 더해 공간의 이야기를 음악으로 잇는 프로그램을 기획합니다.
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      도서관과 문화공간, 기업의 행사까지 — 그 자리의 성격에 맞춰 연주와 이야기의 비중을 조율합니다.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 분야별 전문 강사진 & 파트너 소개 */}
            <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-main)]">
              <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-10">
                <div className="max-w-2xl space-y-2.5">
                  <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[var(--text-main)] tracking-tight">
                    함께하는 분야별 강사진
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    검증된 현장 경험을 지닌 각 분야의 연주자·강사·큐레이터가 프로그램 성격에 맞춰 호흡을 맞춥니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 기타 연주자 */}
                  <div className="p-7 rounded-3xl bg-white border border-[var(--border-subtle)] space-y-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center text-lg">
                        🎸
                      </span>
                      <div>
                        <span className="text-[11px] font-semibold text-[var(--primary)]">Music Director &amp; Guitarist</span>
                        <h3 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                          기타 연주자 · 음악 강사진
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      IMAP Studio 소속 기타리스트 및 음악 강사진이 기초 코드 반주부터 핑거스타일 레슨, 그리고 책과 함께하는 어쿠스틱 라이브 연주를 섬세하게 이끕니다.
                    </p>
                  </div>

                  {/* 발레·댄스 강사 */}
                  <div className="p-7 rounded-3xl bg-white border border-[var(--border-subtle)] space-y-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-[var(--accent-light)] text-[var(--accent)] border border-[var(--accent-border)] flex items-center justify-center text-lg">
                        🩰
                      </span>
                      <div>
                        <span className="text-[11px] font-semibold text-[var(--accent)]">Movement &amp; Alignment</span>
                        <h3 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                          발레 · 댄스 강사진
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      성인 이완 발레와 자세 정렬 지도 경험을 갖춘 전문 강사진이 무리 없는 스트레칭과 호흡을 통해 몸의 긴장을 편안하게 풀어드립니다.
                    </p>
                  </div>

                  {/* 독서 지도자 */}
                  <div className="p-7 rounded-3xl bg-white border border-[var(--border-subtle)] space-y-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-[var(--mint-light)] text-[var(--secondary)] border border-[var(--mint-border)] flex items-center justify-center text-lg">
                        📖
                      </span>
                      <div>
                        <span className="text-[11px] font-semibold text-[var(--secondary)]">Reading Facilitator</span>
                        <h3 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                          독서 지도자
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      부담 없는 질문과 문장 낭독으로 처음 만난 참여자들도 자신의 이야기를 자연스럽게 꺼내어 나눌 수 있도록 돕는 독서 모임 전문 리더입니다.
                    </p>
                  </div>

                  {/* 북 큐레이터 */}
                  <div className="p-7 rounded-3xl bg-white border border-[var(--border-subtle)] space-y-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-[var(--sky-light)] text-[var(--sky)] border border-[var(--sky-border)] flex items-center justify-center text-lg">
                        🔖
                      </span>
                      <div>
                        <span className="text-[11px] font-semibold text-[var(--sky)]">Book Curator</span>
                        <h3 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                          북 큐레이터
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      계절의 흐름과 도서관·기업 등 공간의 성격에 맞는 도서를 선별하고, 책이 전하는 맥락과 감상을 음악과 자연스럽게 연결해 소개합니다.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ========================================================= */}
        {/* VIEW 6: [FAQ (자주 묻는 질문)] 페이지 (아코디언 UI) */}
        {/* ========================================================= */}
        {activeTab === "faq" && (
          <>
            <section className="py-16 sm:py-24 bg-white">
              <div className="max-w-3xl mx-auto px-5 sm:px-8">
                <div className="mb-12 space-y-3">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent-light)] text-[var(--accent)] border border-[var(--accent-border)]">
                    FAQ
                  </span>
                  <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[var(--text-main)] tracking-tight">
                    자주 묻는 질문
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    클래스 참여와 도서관·기업 출강 문의 전 궁금하실 만한 질문들을 담백하게 정리했습니다.
                  </p>
                </div>

                {/* 아코디언 리스트 */}
                <div className="space-y-3.5">
                  {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={item.q}
                        className={`rounded-2xl border transition-colors ${
                          isOpen
                            ? "border-[var(--primary)] bg-[var(--primary-light)]/35"
                            : "border-[var(--border-subtle)] bg-white hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full px-5 sm:px-6 py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <div className="flex items-start gap-3">
                            <span className="font-serif-luxury font-bold text-sm sm:text-base text-[var(--accent)] shrink-0 mt-0.5">
                              Q{idx + 1}.
                            </span>
                            <span className="font-serif-luxury font-bold text-sm sm:text-base text-[var(--text-main)] leading-snug">
                              {item.q}
                            </span>
                          </div>
                          <span
                            className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs shrink-0 transition-transform duration-200 ${
                              isOpen
                                ? "bg-[var(--primary)] text-white border-[var(--primary)] rotate-180"
                                : "bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-subtle)]"
                            }`}
                            aria-hidden="true"
                          >
                            ▾
                          </span>
                        </button>

                        {isOpen && (
                          <div className="px-5 sm:px-6 pb-5 pt-1 pl-12 sm:pl-14 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed animate-fadeIn">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 하단 추가 문의 안내 박스 */}
                <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1">
                    <h2 className="font-serif-luxury text-lg font-bold text-[var(--text-main)]">
                      더 궁금하신 점이 있으신가요?
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                      원하시는 일정이나 공간 성격에 맞는 맞춤 안내를 도와드립니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openInquiryModal("일반 문의 및 응원 메시지")}
                      className="px-4 py-2.5 rounded-full text-xs font-semibold bg-white border border-[var(--border-strong)] hover:bg-[var(--primary-light)] text-[var(--text-main)] transition-colors cursor-pointer"
                    >
                      클래스 문의하기
                    </button>
                    <button
                      type="button"
                      onClick={() => openB2BInquiryModal()}
                      className="px-4.5 py-2.5 rounded-full text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer shadow-2xs"
                    >
                      출강 · 제휴 문의하기
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
        </div>
      </main>

      {/* 모바일 스와이프 전환 시 현재 이동한 메뉴를 알리는 하단 피드백 배지 */}
      {swipeToastLabel && (
        <div
          role="status"
          aria-live="polite"
          className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-fadeIn"
        >
          <div className="px-4 py-2 rounded-full bg-[var(--primary-dark)]/92 text-white backdrop-blur-md shadow-lg border border-white/15 flex items-center gap-2.5 whitespace-nowrap">
            <span className="text-xs font-bold tracking-tight">
              {swipeToastLabel}
            </span>
            <span className="flex items-center gap-1" aria-hidden="true">
              {SITE_CONFIG.navItems.map((item) => (
                <span
                  key={item.tab}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    item.tab === activeTab
                      ? "w-3.5 bg-[var(--accent-vibrant)]"
                      : "w-1.5 bg-white/35"
                  }`}
                />
              ))}
            </span>
          </div>
        </div>
      )}

      <Footer onSelectTab={handleSelectTab} />
      <InquiryModal />
      <B2BInquiryModal />
    </div>
  );
}

"use client";

import { useState } from "react";
import type { PageTab } from "@/data/site-config";
import Navbar from "./navbar";
import Footer from "./footer";
import InquiryModal, { openInquiryModal } from "./inquiry-modal";
import B2BInquiryModal, { openB2BInquiryModal } from "./b2b-inquiry-modal";
import InquiryTriggerButton from "./inquiry-trigger-button";
import ArchiveSection from "./archive-section";
import B2BInquiryForm from "./b2b-inquiry-form";
import HighlightBanner from "./highlight-banner";
import { NOTICE_ITEMS, type NoticeBadgeTone } from "@/data/notices";

const NOTICE_BADGE_STYLES: Record<NoticeBadgeTone, string> = {
  indigo: "bg-[var(--primary-light)] text-[var(--primary)] border-[var(--primary-border)]",
  violet: "bg-[var(--accent-light)] text-[var(--accent)] border-[var(--accent-border)]",
  mint: "bg-[var(--mint-light)] text-[var(--secondary)] border-[var(--mint-border)]",
  sky: "bg-[var(--sky-light)] text-[var(--sky)] border-[var(--sky-border)]",
};

const FAQ_ITEMS = [
  {
    q: "악기를 한 번도 다뤄보지 않았거나 몸이 뻣뻣해도 클래스에 참여할 수 있나요?",
    a: "네, 물론입니다. JI.Stage의 모든 클래스는 악기를 처음 접하거나 평소 스트레칭이 낯선 분도 편안하게 따라오실 수 있도록 소수 인원으로 천천히 호흡을 맞추며 진행합니다. 숙련도보다 자신의 속도로 음악과 움직임을 경험하는 데 초점을 둡니다.",
  },
  {
    q: "개인 악기(기타)나 스트레칭 매트를 직접 챙겨가야 하나요?",
    a: "공간 내에 연습용 어쿠스틱 기타와 스트레칭 매트·소도구가 모두 준비되어 있어 별도의 장비 없이 가벼운 마음으로 오셔도 됩니다. 개인 악기를 지참해 수업을 듣고 싶으신 경우에도 편하게 가져오실 수 있습니다.",
  },
  {
    q: "도서관이나 기업 복지 담당자인데, 원데이 특강 외에 10~20회 정기 동아리 레슨도 가능한가요?",
    a: "네, 가능합니다. 일회성 북 콘서트나 힐링 워크숍뿐만 아니라 기업 사내 동아리, 문화재단 생활예술 지원사업, 복지관 등을 대상으로 10~20회차 이상 꾸준히 이어가는 정기 출강 커리큘럼도 맞춤형으로 운영하고 있습니다.",
  },
  {
    q: "출강 의뢰 시 강사진 섭외와 커리큘럼 기획까지 모두 진행되나요?",
    a: "네, 기관의 공간 환경과 참여 대상, 예산 및 일정만 공유해 주시면 적합한 전문 강사진(기타 연주자, 발레·댄스 강사, 독서 지도자, 북 큐레이터) 매칭부터 세부 커리큘럼 구성, 현장 진행까지 원스톱으로 기획해 제안드립니다.",
  },
  {
    q: "클래스 신청이나 출강·제휴 사전 상담은 어떻게 진행되나요?",
    a: "상단의 [프로그램 신청] 또는 [출강 · 공간 제휴 문의] 버튼을 통해 간단한 연락처와 희망 내용을 남겨주시면, 확인 후 담당자가 순차적으로 연락드려 일정과 세부 사항을 차분히 안내해 드립니다.",
  },
  {
    q: "혼자 신청해도 어색하지 않을까요? 주로 어떤 분들이 참여하시나요?",
    a: "전체 참여자의 80% 이상이 혼자 신청해 오시는 분들입니다. 4~6인 내외의 소수 정예로 음악과 스트레칭, 책 속 문장에 자연스럽게 집중하는 분위기라 처음 오셔도 부담 없이 편안하게 어울리실 수 있습니다.",
  },
  {
    q: "정기 레슨이나 소모임 수강 중 부득이하게 결석하면 보강이나 일정 조율이 가능한가요?",
    a: "개인 레슨은 사전 연락 시 요일·시간 조율이 가능하며, 소그룹 클래스의 경우에도 다른 요일 클래스 교차 참여나 개인 연습 가이드 안내 등 유연하게 보강하실 수 있도록 조율해 드립니다.",
  },
  {
    q: "기관·도서관·기업 출강 시 강사료 결제나 세금계산서 등 행정 서류 처리도 지원되나요?",
    a: "네, 가능합니다. 기관 및 기업의 지출 절차에 맞춰 공식 견적서, 커리큘럼 제안서, 강사 프로필을 사전에 제공해 드리며 세금계산서 발행 및 정산 서류 처리까지 원활하게 지원해 드립니다.",
  },
];

export default function HomeShell() {
  const [activeTab, setActiveTab] = useState<PageTab>("home");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [openNoticeId, setOpenNoticeId] = useState<string | null>(
    NOTICE_ITEMS[0]?.id ?? null
  );

  const handleSelectTab = (tab: PageTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] relative overflow-hidden">
      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="flex-1 relative z-10">
        {/* ========================================================= */}
        {/* VIEW 1: 홈 (여백이 돋보이는 간결한 히어로 + 3단 핵심 카드) */}
        {/* ========================================================= */}
        {activeTab === "home" && (
          <div className="animate-fadeIn">
            {/* HERO SECTION */}
            <section className="pt-12 pb-16 sm:pt-16 sm:pb-20">
              <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center space-y-6">
                <h1 className="font-serif-luxury text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-[var(--text-main)] leading-[1.25] max-w-3xl mx-auto">
                  바쁜 일상 속, 당신이
                  <br className="hidden sm:inline" /> 자기만의 리듬과 감각을 되찾는 무대
                </h1>

                <p className="text-sm sm:text-base text-[var(--text-muted)] font-normal max-w-2xl mx-auto leading-relaxed">
                  음악을 배우고 몸을 움직이며 온전한 나로 숨 쉬는 곳 JI.Stage
                </p>

                {/* 이달의 하이라이트 큐레이션 슬라이드 배너 */}
                <div className="!mt-9">
                  <HighlightBanner />
                </div>
              </div>
            </section>

            {/* 히어로 바로 아래: 3단 핵심 카드 */}
            <section className="pb-24 sm:pb-32">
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
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: [클래스 안내] 페이지 (라인업 3종 + 호스트 및 공간 위치) */}
        {/* ========================================================= */}
        {activeTab === "classes" && (
          <div className="animate-fadeIn">
            <section className="py-16 sm:py-24 bg-white">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="max-w-2xl mb-14 space-y-3">
                  <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[var(--text-main)] tracking-tight">
                    일상의 감각을 깨우는 JI.Stage 클래스
                  </h1>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                    아늑한 공간에서 소수로 깊이 있게 배우고, 음악과 문장, 움직임으로 일상의 리듬을 회복하는 프로그램입니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* ① 어쿠스틱 기타 소모임 & 개인 레슨 */}
                  <div className="p-8 rounded-3xl bg-[var(--bg-main)]/45 border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[var(--primary)] hover:shadow-md transition-all">
                    <div className="space-y-4">
                      <span className="text-2xl">🎸</span>
                      <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)] leading-snug">
                        어쿠스틱 기타 소모임 &amp; 개인 레슨
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        좋아하는 곡을 기초 코드부터 핑거스타일 연주까지 차근차근 배우는 기타 레슨 및 소모임입니다. 악기가 없어도 공간 내 기타 대여로 편안하게 시작할 수 있습니다.
                      </p>
                      <div className="p-3.5 rounded-2xl bg-white border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1">
                        <p>• <strong>대상:</strong> 입문자부터 경험자까지</p>
                        <p>• <strong>진행:</strong> 1:1 맞춤 레슨 및 소그룹 연주</p>
                        <p>• <strong>지원:</strong> 연습용 어쿠스틱 기타 대여</p>
                      </div>
                    </div>
                    <div className="pt-6 space-y-4">
                      <div className="p-3.5 rounded-2xl bg-white border border-[var(--primary-border)] text-xs text-[var(--text-main)] space-y-1.5">
                        <p className="flex items-start gap-2">
                          <span className="shrink-0">🗓️</span>
                          <span><strong>요일·시간:</strong> 매주 화·목 저녁 7:30 / 토요일 오전 11:00</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="shrink-0">💳</span>
                          <span><strong>참가비:</strong> 월 4회 120,000원 / 1회 35,000원 (예시)</span>
                        </p>
                      </div>
                      <InquiryTriggerButton
                        variant="secondary"
                        category="기타 레슨 / 스튜디오 문의"
                        label="클래스 신청"
                        className="w-full justify-center"
                      />
                    </div>
                  </div>

                  {/* ② 책 한 권의 문장과 이야기가 있는 연주 */}
                  <div className="p-8 rounded-3xl bg-[var(--bg-main)]/45 border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[var(--primary)] hover:shadow-md transition-all">
                    <div className="space-y-4">
                      <span className="text-2xl">📖🎶</span>
                      <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)] leading-snug">
                        책 한 권의 문장과 이야기가 있는 연주
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        선정된 책 한 권의 문장을 함께 읽고 생각을 나눈 뒤, 이야기의 여운에 어울리는 어쿠스틱 기타 라이브 연주를 감상하는 시간입니다.
                      </p>
                      <div className="p-3.5 rounded-2xl bg-white border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1">
                        <p>• <strong>정원:</strong> 4~6인 소규모 진행</p>
                        <p>• <strong>구성:</strong> 문장 낭독 · 깊은 대화 · 기타 연주</p>
                        <p>• <strong>포함:</strong> 웰컴 티 &amp; 다과 제공</p>
                      </div>
                    </div>
                    <div className="pt-6 space-y-4">
                      <div className="p-3.5 rounded-2xl bg-white border border-[var(--primary-border)] text-xs text-[var(--text-main)] space-y-1.5">
                        <p className="flex items-start gap-2">
                          <span className="shrink-0">🗓️</span>
                          <span><strong>요일·시간:</strong> 매주 수요일 저녁 7:30 / 토요일 오후 4:00</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="shrink-0">💳</span>
                          <span><strong>참가비:</strong> 월 4회 100,000원 / 1회 30,000원 (예시)</span>
                        </p>
                      </div>
                      <InquiryTriggerButton
                        variant="secondary"
                        category="독서 앙상블 / 문화 프로그램 참여"
                        label="프로그램 신청"
                        className="w-full justify-center"
                      />
                    </div>
                  </div>

                  {/* ③ 굳은 몸을 푸는 이완 발레 & 스트레칭 클래스 */}
                  <div className="p-8 rounded-3xl bg-[var(--bg-main)]/45 border border-[var(--border-subtle)] flex flex-col justify-between hover:border-[var(--primary)] hover:shadow-md transition-all">
                    <div className="space-y-4">
                      <span className="text-2xl">🩰</span>
                      <h2 className="font-serif-luxury text-xl font-bold text-[var(--text-main)] leading-snug">
                        굳은 몸을 푸는 이완 발레 &amp; 스트레칭 클래스
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        일상 속 굳어진 어깨와 허리, 코어의 긴장을 호흡과 함께 부드럽게 풀어주는 이완 발레 및 스트레칭 클래스입니다. 유연하지 않아도 누구나 참여할 수 있습니다.
                      </p>
                      <div className="p-3.5 rounded-2xl bg-white border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1">
                        <p>• <strong>대상:</strong> 자세 교정과 이완이 필요한 분</p>
                        <p>• <strong>구성:</strong> 호흡 정렬 · 발레 스트레칭 · 바디 릴리즈</p>
                        <p>• <strong>준비물:</strong> 편안한 운동복</p>
                      </div>
                    </div>
                    <div className="pt-6 space-y-4">
                      <div className="p-3.5 rounded-2xl bg-white border border-[var(--primary-border)] text-xs text-[var(--text-main)] space-y-1.5">
                        <p className="flex items-start gap-2">
                          <span className="shrink-0">🗓️</span>
                          <span><strong>요일·시간:</strong> 매주 수·금 오전 11:00 / 목요일 저녁 8:00</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="shrink-0">💳</span>
                          <span><strong>참가비:</strong> 월 4회 100,000원 / 1회 30,000원 (예시)</span>
                        </p>
                      </div>
                      <InquiryTriggerButton
                        variant="secondary"
                        category="독서 앙상블 / 문화 프로그램 참여"
                        label="클래스 신청"
                        className="w-full justify-center"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 하단: 호스트 소개 및 공간 위치 안내 섹션 */}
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
                          src="/card_lesson.jpg"
                          alt="JI.Stage 호스트 JI 프로필"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-serif-luxury text-2xl font-bold text-[var(--text-main)]">
                          호스트 JI
                        </h3>
                        <p className="text-xs sm:text-sm font-medium text-[var(--primary)]">
                          기타리스트 · 무브먼트 가이드 · 문화 기획 스튜디오 운영
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="font-serif-luxury text-base sm:text-lg font-bold text-[var(--text-main)] leading-relaxed">
                        &ldquo;각자의 자리에서 빛나는 좋은 예술가·전문가들과 함께, 바쁜 일상 속 당신이 자기만의 리듬과 감각을 되찾는 무대를 만듭니다. 소규모 모임부터 기업·기관 출강까지 진심을 담아 기획합니다.&rdquo;
                      </p>
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-loose">
                        기타 연주와 레슨, 성인 발레와 움직임, 그리고 책과 사람이 만나는 독서 앙상블을 꾸준히 기획해 왔습니다.
                        이제는 각 분야의 검증된 독서 지도자·북 큐레이터·연주자·댄스 강사진과 함께 공간 내 클래스는 물론
                        도서관·기업·서점 출강을 통해 더 많은 일상에 다정한 예술을 전하고 있습니다.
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
                        <p className="leading-relaxed">
                          경기도 광명시 도덕로 56 (지하철 7호선 광명사거리역 인근)
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--bg-main)]/55 border border-[var(--border-subtle)] space-y-1">
                        <p className="font-bold text-[var(--text-main)]">🏡 운영 방식</p>
                        <p className="leading-relaxed">
                          소수 정예 사전 예약제 운영
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--bg-main)]/55 border border-[var(--border-subtle)] space-y-1">
                        <p className="font-bold text-[var(--text-main)]">🕰️ 운영 시간</p>
                        <p className="leading-relaxed">
                          평일 11:00 – 21:00 / 주말 정기 모임 및 출강·기획 미팅 운영
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 3: [기관·기업 출강] 페이지 (진한 네이비/다크 톤 강조 박스) */}
        {/* ========================================================= */}
        {activeTab === "b2b" && (
          <div className="animate-fadeIn">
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
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 4: [공지·소식] 페이지 (리스트형 게시판 + 클릭 시 상세 펼침) */}
        {/* ========================================================= */}
        {activeTab === "notices" && (
          <div className="animate-fadeIn">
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
                        <button
                          type="button"
                          onClick={() =>
                            setOpenNoticeId(isOpen ? null : notice.id)
                          }
                          aria-expanded={isOpen}
                          className={`w-full px-3 sm:px-5 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            isOpen
                              ? "bg-[var(--bg-main)]/75"
                              : "hover:bg-[var(--bg-main)]/45"
                          }`}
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

                          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                            <span className="text-xs text-[var(--text-subtle)] tabular-nums">
                              {notice.date}
                            </span>
                            <span
                              className={`w-6 h-6 rounded-full border flex items-center justify-center text-[11px] transition-transform duration-200 ${
                                isOpen
                                  ? "bg-[var(--primary)] text-white border-[var(--primary)] rotate-180"
                                  : "bg-white text-[var(--text-muted)] border-[var(--border-subtle)]"
                              }`}
                              aria-hidden="true"
                            >
                              ▾
                            </span>
                          </div>
                        </button>

                        {/* 펼쳐지는 상세 본문 */}
                        {isOpen && (
                          <div className="px-4 sm:px-8 py-6 bg-[var(--bg-main)]/50 border-t border-[var(--border-subtle)]/70 space-y-4 animate-fadeIn">
                            <div className="space-y-3 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-3xl">
                              {notice.content.map((paragraph, pIdx) => (
                                <p key={pIdx}>{paragraph}</p>
                              ))}
                            </div>

                            {notice.ctaType && (
                              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                                {notice.ctaType === "b2b" ? (
                                  <button
                                    type="button"
                                    onClick={() => openB2BInquiryModal()}
                                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer shadow-2xs"
                                  >
                                    출강 · 공간 제휴 문의하기 →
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
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 5: [아카이브] 페이지 (대표 영상/글 그리드 + 채널 더보기 버튼) */}
        {/* ========================================================= */}
        {activeTab === "archive" && (
          <div className="animate-fadeIn">
            <ArchiveSection />
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 5: [스튜디오 소개] 페이지 (기획 철학 & 강사진 소개) */}
        {/* ========================================================= */}
        {activeTab === "about" && (
          <div className="animate-fadeIn">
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
                    JI.Stage는 오프라인 음악 스튜디오 &lsquo;IMAP Studio&rsquo;의 탄탄한 연주·레슨 인프라를 기반으로 출발한 문화 기획 스튜디오입니다. 음악(기타)과 움직임(발레·스트레칭), 그리고 이야기(책)가 일상 속에서 과장 없이 자연스럽게 어우러지는 시간을 기획합니다.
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
                      하루 종일 굳어 있던 어깨와 마음을 부드러운 이완 발레·스트레칭으로 풀어내며, 내 몸의 신호에 귀 기울이는 고요한 움직임의 시간을 제안합니다.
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
                      선정된 책 속 한 문장과 어쿠스틱 연주가 만나 생각을 나누는 자리로 이어집니다. 아늑한 공간에서 시작해 도서관과 기업, 다양한 문화 공간으로 확장합니다.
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
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 6: [FAQ (자주 묻는 질문)] 페이지 (아코디언 UI) */}
        {/* ========================================================= */}
        {activeTab === "faq" && (
          <div className="animate-fadeIn">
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
          </div>
        )}
      </main>

      <Footer onSelectTab={handleSelectTab} />
      <InquiryModal />
      <B2BInquiryModal />
    </div>
  );
}

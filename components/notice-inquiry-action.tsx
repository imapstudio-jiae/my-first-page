"use client";

import { openInquiryModal } from "./inquiry-modal";
import { openB2BInquiryModal } from "./b2b-inquiry-modal";
import type { NoticeItem } from "@/data/notices";

/**
 * 공지 개별 페이지 하단의 문의·신청 버튼.
 * 목록에서 펼쳤을 때와 똑같은 문의 창이 열리도록 맞춰 두었습니다.
 */
export default function NoticeInquiryAction({ notice }: { notice: NoticeItem }) {
  if (!notice.ctaType) return null;

  if (notice.ctaType === "b2b") {
    return (
      <button
        type="button"
        onClick={() => openB2BInquiryModal()}
        className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer shadow-2xs"
      >
        출강 · 공간 제휴 문의하기 →
      </button>
    );
  }

  if (notice.ctaType === "concert") {
    return (
      <button
        type="button"
        onClick={() =>
          openInquiryModal(notice.ctaSubject ?? "12월 하우스 콘서트 관람 신청 / 문의")
        }
        className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white transition-colors cursor-pointer shadow-2xs"
      >
        {notice.ctaLabel ?? "하우스 콘서트 관람 신청 / 좌석 문의 →"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openInquiryModal("독서 앙상블 / 문화 프로그램 참여")}
      className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors cursor-pointer shadow-2xs"
    >
      프로그램 신청 / 문의하기 →
    </button>
  );
}

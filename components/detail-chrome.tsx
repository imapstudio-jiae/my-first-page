"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import Navbar from "./navbar";
import Footer from "./footer";
import InquiryModal from "./inquiry-modal";
import B2BInquiryModal from "./b2b-inquiry-modal";
import type { PageTab } from "@/data/site-config";

/**
 * 공지·아카이브 개별 페이지에서도 홈과 같은 머리말·꼬리말·문의 모달을 그대로 쓰기 위한 껍데기입니다.
 * 메뉴를 누르면 해당 탭이 열린 홈 주소(/?tab=...)로 이동합니다.
 */
export default function DetailChrome({
  activeTab,
  children,
}: {
  activeTab: PageTab;
  children: ReactNode;
}) {
  const router = useRouter();

  const goToTab = (tab: PageTab) => {
    router.push(tab === "home" ? "/" : `/?tab=${tab}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] relative overflow-hidden">
      <Navbar activeTab={activeTab} onSelectTab={goToTab} />
      <main className="flex-1 relative z-10 overflow-x-clip">{children}</main>
      <Footer onSelectTab={goToTab} />
      <InquiryModal />
      <B2BInquiryModal />
    </div>
  );
}

"use client";

import { SITE_CONFIG, type PageTab } from "@/data/site-config";
import { openInquiryModal } from "./inquiry-modal";
import VisitorCounter from "./visitor-counter";

interface FooterProps {
  onSelectTab?: (tab: PageTab) => void;
}

export default function Footer({ onSelectTab }: FooterProps = {}) {
  const { youtube, naverBlog } = SITE_CONFIG.social;

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)] py-14 transition-colors">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-10 border-b border-[var(--border-subtle)]">
          {/* Brand & Identity Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-serif-luxury font-bold text-2xl text-[var(--text-main)]">
                JI<span className="text-[var(--accent)] font-black">.</span>Stage
              </span>
              <span className="font-serif-luxury text-xs text-[var(--text-muted)] font-semibold tracking-wide">
                | by IMAP Studio
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-sm">
              IMAP 스튜디오가 제안하는 일상의 음악과 연습, 그리고 문화 기획 프로그램 파트입니다.
            </p>
            <div className="text-xs text-[var(--text-subtle)] space-y-1">
              <p>📍 위치: 경기도 광명시 도덕로 56 (JI.Stage)</p>
              <p>✉️ 이메일: {SITE_CONFIG.email}</p>
            </div>
            <div className="pt-1">
              <a
                href={SITE_CONFIG.imapStudioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-[var(--primary-border)] text-[var(--primary-dark)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-all shadow-2xs"
              >
                <span>IMAP Studio 바로가기</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          {/* Quick Menu Column */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-main)] font-serif-luxury">
              Menu
            </h4>
            <ul className="space-y-2 text-sm">
              {SITE_CONFIG.navItems.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onSelectTab?.(item.tab)}
                    className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <span className="text-xs text-[var(--accent)]">✦</span>
                    <span className="font-medium text-[var(--text-main)]">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Clean Single Social Link Set: YouTube & Naver Blog */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-main)] font-serif-luxury">
              Channels
            </h4>
            <p className="text-xs text-[var(--text-muted)]">
              연주 영상과 활동 기록을 만나보세요.
            </p>

            {/* 단 1세트: YouTube & Naver Blog 링크 */}
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={youtube.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[var(--border-subtle)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-main)] transition-colors shadow-2xs"
              >
                <svg
                  className="w-3.5 h-3.5 text-[#E11D48] fill-current shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span>YouTube</span>
              </a>

              <a
                href={naverBlog.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[var(--border-subtle)] hover:border-[var(--primary)] text-xs font-semibold text-[var(--text-main)] transition-colors shadow-2xs"
              >
                <span className="w-4 h-4 rounded-full bg-[#03C75A] text-white flex items-center justify-center text-[10px] font-black leading-none shrink-0">
                  N
                </span>
                <span>Naver Blog</span>
              </a>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => openInquiryModal("일반 문의")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[var(--border-subtle)] hover:bg-[var(--primary-light)] text-xs font-bold text-[var(--text-main)] shadow-2xs transition-colors cursor-pointer"
              >
                <span className="text-[var(--accent)]">✦</span>
                <span>문의하기</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-subtle)] gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-4">
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.name} | by IMAP Studio.{" "}
              <span className="block sm:inline">All rights reserved. · Managed by Jiae Kim</span>
            </p>
            <VisitorCounter />
          </div>
          <a href="#" className="hover:underline text-[var(--primary)]">
            맨 위로 이동 ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

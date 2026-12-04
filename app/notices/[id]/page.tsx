import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NOTICE_ITEMS, type NoticeBadgeTone } from "@/data/notices";
import { SITE_CONFIG } from "@/data/site-config";
import DetailChrome from "@/components/detail-chrome";
import NoticeInquiryAction from "@/components/notice-inquiry-action";

// 목록에 있는 글만 페이지로 만듭니다. 없는 주소는 404.
export const dynamicParams = false;

const NOTICE_BADGE_STYLES: Record<NoticeBadgeTone, string> = {
  indigo: "bg-[var(--primary-light)] text-[var(--primary)] border-[var(--primary-border)]",
  violet: "bg-[var(--accent-light)] text-[var(--accent)] border-[var(--accent-border)]",
  mint: "bg-[var(--mint-light)] text-[var(--secondary)] border-[var(--mint-border)]",
  sky: "bg-[var(--sky-light)] text-[var(--sky)] border-[var(--sky-border)]",
};

export function generateStaticParams() {
  return NOTICE_ITEMS.map((notice) => ({ id: notice.id }));
}

/** "2026.12.04" → "2026-12-04T09:00:00+09:00" (검색엔진용 날짜) */
function toIsoDate(date: string): string | undefined {
  const matched = date.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (!matched) return undefined;
  return `${matched[1]}-${matched[2]}-${matched[3]}T09:00:00+09:00`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const notice = NOTICE_ITEMS.find((item) => item.id === id);

  if (!notice) {
    return {
      title: `공지·소식을 찾을 수 없습니다 | ${SITE_CONFIG.name}`,
      robots: { index: false },
    };
  }

  const canonical = `/notices/${notice.id}`;
  const ogImage = notice.images?.[0];

  return {
    title: `${notice.title} | ${SITE_CONFIG.name} 공지·소식`,
    description: notice.summary,
    alternates: { canonical },
    openGraph: {
      title: notice.title,
      description: notice.summary,
      url: canonical,
      siteName: SITE_CONFIG.name,
      locale: "ko_KR",
      type: "article",
      publishedTime: toIsoDate(notice.date),
      images: ogImage
        ? [{ url: ogImage.src, alt: ogImage.alt }]
        : [{ url: "/moon.jpg", width: 576, height: 1024, alt: "JI.Stage" }],
    },
  };
}

/** 본문에 적힌 http(s) 주소를 누를 수 있는 링크로 보여 줍니다. */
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

/** 일시·장소·문의처럼 " / "로 나눈 안내 줄은 작은 카드로 묶어 보여 줍니다. */
function NoticeScheduleCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-3.5 space-y-2">
      {text.split(" / ").map((line) => {
        const sep = line.indexOf(":");
        const label = sep > -1 ? line.slice(0, sep).trim() : "";
        const value = sep > -1 ? line.slice(sep + 1).trim() : line;
        return (
          <p
            key={line}
            className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 text-sm"
          >
            <span className="shrink-0 font-semibold text-[var(--accent-hover)] sm:w-12">
              {label}
            </span>
            <span className="text-[var(--text-main)] font-medium leading-relaxed">
              {renderNoticeText(value)}
            </span>
          </p>
        );
      })}
    </div>
  );
}

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const notice = NOTICE_ITEMS.find((item) => item.id === id);

  if (!notice) notFound();

  const otherNotices = NOTICE_ITEMS.filter((item) => item.id !== notice.id).slice(0, 3);

  return (
    <DetailChrome activeTab="notices">
      <article className="py-10 sm:py-16 bg-white">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          {/* 현재 위치 */}
          <nav
            aria-label="현재 위치"
            className="mb-7 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-subtle)]"
          >
            <Link href="/" className="hover:text-[var(--primary)] transition-colors">
              홈
            </Link>
            <span aria-hidden="true">›</span>
            <Link
              href="/?tab=notices"
              className="hover:text-[var(--primary)] transition-colors"
            >
              공지 · 소식
            </Link>
          </nav>

          {/* 제목 영역 */}
          <header className="space-y-4 mb-9">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                NOTICE_BADGE_STYLES[notice.badgeTone]
              }`}
            >
              {notice.badge}
            </span>
            <h1 className="font-serif-luxury text-2xl sm:text-[34px] font-bold leading-[1.35] tracking-tight text-[var(--text-main)] text-balance">
              {notice.title}
            </h1>
            <p className="text-xs text-[var(--text-subtle)] tabular-nums">
              {notice.date}
            </p>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {notice.summary}
            </p>
          </header>

          {/* 본문 */}
          <div className="border-t-2 border-[var(--primary-dark)] pt-8 space-y-5">
            <div className="space-y-4 text-sm sm:text-base text-[var(--text-muted)] leading-[1.85]">
              {notice.content.map((paragraph, idx) =>
                paragraph.startsWith("일시:") ? (
                  <NoticeScheduleCard key={idx} text={paragraph} />
                ) : (
                  <p key={idx}>{renderNoticeText(paragraph)}</p>
                )
              )}
            </div>

            {notice.images && notice.images.length > 0 && (
              <div
                className={
                  notice.images.length > 1
                    ? "grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-2"
                    : "flex justify-center pt-2"
                }
              >
                {notice.images.map((image) => (
                  <figure
                    key={image.src}
                    className={`space-y-2 min-w-0 ${
                      notice.images && notice.images.length > 1
                        ? ""
                        : "w-full sm:w-[380px]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.src}
                      alt={image.alt}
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
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <NoticeInquiryAction notice={notice} />
              </div>
            )}
          </div>

          {/* 다른 소식 */}
          {otherNotices.length > 0 && (
            <section className="mt-12 p-5 sm:p-6 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
              <h2 className="font-serif-luxury text-base font-bold text-[var(--text-main)]">
                다른 소식
              </h2>
              <ul className="divide-y divide-[var(--border-subtle)]/80">
                {otherNotices.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/notices/${item.id}`}
                      className="flex items-start justify-between gap-3 py-2.5 group"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[var(--text-main)] leading-snug group-hover:text-[var(--primary)] transition-colors line-clamp-2">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-xs text-[var(--text-subtle)] tabular-nums">
                        {item.date}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 목록으로 */}
          <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/?tab=notices"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] text-[var(--text-main)] hover:bg-[var(--primary-light)] hover:border-[var(--primary)] transition-colors"
            >
              <span aria-hidden="true">←</span>
              <span>공지 · 소식 목록으로</span>
            </Link>
            <span className="text-xs text-[var(--text-subtle)]">
              {SITE_CONFIG.name} · Notice &amp; News
            </span>
          </div>
        </div>
      </article>
    </DetailChrome>
  );
}

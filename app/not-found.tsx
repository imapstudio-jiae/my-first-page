import Link from "next/link";
import DetailChrome from "@/components/detail-chrome";

export default function NotFound() {
  return (
    <DetailChrome activeTab="home">
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-xl mx-auto px-5 sm:px-8 text-center space-y-5">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--primary-border)]">
            404 · Page Not Found
          </span>
          <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[var(--text-main)] leading-snug">
            찾으시는 소식이나 기록이 없습니다
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            주소가 바뀌었거나 정리된 글일 수 있습니다. 공지·소식과 아카이브에서 다시 찾아보세요.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/"
              className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition-colors shadow-2xs"
            >
              홈으로
            </Link>
            <Link
              href="/?tab=notices"
              className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] text-[var(--text-main)] hover:bg-[var(--primary-light)] transition-colors"
            >
              공지 · 소식 보기
            </Link>
            <Link
              href="/?tab=archive"
              className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] text-[var(--text-main)] hover:bg-[var(--primary-light)] transition-colors"
            >
              아카이브 보기
            </Link>
          </div>
        </div>
      </section>
    </DetailChrome>
  );
}

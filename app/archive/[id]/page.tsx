import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARCHIVE_ITEMS } from "@/data/archive";
import { SITE_CONFIG } from "@/data/site-config";
import DetailChrome from "@/components/detail-chrome";

// 목록에 있는 항목만 페이지로 만듭니다. 없는 주소는 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVE_ITEMS.map((item) => ({ id: item.id }));
}

/** 유튜브 기본 썸네일(항상 존재하는 hqdefault) 주소 */
function youtubeThumbnail(youtubeId?: string) {
  return youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : undefined;
}

function itemThumbnail(item: (typeof ARCHIVE_ITEMS)[number]) {
  return item.thumbnail ?? youtubeThumbnail(item.youtubeId) ?? "/jistage_hero.jpg";
}

function itemExternalUrl(item: (typeof ARCHIVE_ITEMS)[number]) {
  if (item.type === "youtube") {
    return item.youtubeUrl ?? `https://www.youtube.com/watch?v=${item.youtubeId}`;
  }
  return item.blogUrl;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = ARCHIVE_ITEMS.find((entry) => entry.id === id);

  if (!item) {
    return {
      title: `아카이브를 찾을 수 없습니다 | ${SITE_CONFIG.name}`,
      robots: { index: false },
    };
  }

  const canonical = `/archive/${item.id}`;
  const image = itemThumbnail(item);

  return {
    title: `${item.title} | ${SITE_CONFIG.name} 아카이브`,
    description: item.description,
    alternates: { canonical },
    openGraph: {
      title: item.title,
      description: item.description,
      url: canonical,
      siteName: SITE_CONFIG.name,
      locale: "ko_KR",
      type: item.type === "youtube" ? "video.other" : "article",
      images: [
        {
          url: image,
          width: item.type === "youtube" ? 480 : undefined,
          height: item.type === "youtube" ? 360 : undefined,
          alt: item.title,
        },
      ],
    },
  };
}

export default async function ArchiveDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = ARCHIVE_ITEMS.find((entry) => entry.id === id);

  if (!item) notFound();

  const externalUrl = itemExternalUrl(item);
  const thumbUrl = itemThumbnail(item);
  const isYoutube = item.type === "youtube";
  const otherItems = ARCHIVE_ITEMS.filter((entry) => entry.id !== item.id).slice(0, 3);

  return (
    <DetailChrome activeTab="archive">
      <article className="py-10 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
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
              href="/?tab=archive"
              className="hover:text-[var(--primary)] transition-colors"
            >
              아카이브
            </Link>
          </nav>

          {/* 제목 영역 */}
          <header className="space-y-4 mb-8">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-[var(--mint-light)] text-[var(--secondary)] border-[var(--mint-border)]">
              아카이브 · {isYoutube ? "연주 영상" : "글"}
            </span>
            <h1 className="font-serif-luxury text-2xl sm:text-[32px] font-bold leading-[1.38] tracking-tight text-[var(--text-main)] text-balance">
              {item.title}
            </h1>
            <p className="text-xs text-[var(--text-subtle)] tabular-nums">{item.date}</p>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {item.description}
            </p>
          </header>

          {/* 영상 또는 대표 이미지 */}
          {isYoutube && item.youtubeId ? (
            <div className="relative w-full pt-[56.25%] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black shadow-sm">
              <iframe
                src={`https://www.youtube.com/embed/${item.youtubeId}?playsinline=1&rel=0`}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0 block"
              />
            </div>
          ) : (
            <a
              href={externalUrl ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-main)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbUrl}
                alt={item.title}
                className="block w-full h-auto object-cover"
              />
            </a>
          )}

          {/* 태그 · 원문 링크 */}
          <div className="mt-7 space-y-5">
            {item.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {externalUrl && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white shadow-xs transition-all ${
                  isYoutube
                    ? "bg-[#E11D48] hover:bg-[#BE123C]"
                    : "bg-[#03C75A] hover:bg-[#02a94c]"
                }`}
              >
                <span>{isYoutube ? "유튜브에서 크게 보기" : "네이버 블로그에서 보기"}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          {/* 다른 기록 */}
          {otherItems.length > 0 && (
            <section className="mt-12 p-5 sm:p-6 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
              <h2 className="font-serif-luxury text-base font-bold text-[var(--text-main)]">
                아카이브의 다른 기록
              </h2>
              <ul className="divide-y divide-[var(--border-subtle)]/80">
                {otherItems.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={`/archive/${entry.id}`}
                      className="flex items-start justify-between gap-3 py-2.5 group"
                    >
                      <span className="text-xs sm:text-sm font-medium text-[var(--text-main)] leading-snug group-hover:text-[var(--primary)] transition-colors line-clamp-2">
                        {entry.title}
                      </span>
                      <span className="shrink-0 text-xs text-[var(--text-subtle)] tabular-nums">
                        {entry.date}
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
              href="/?tab=archive"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] text-[var(--text-main)] hover:bg-[var(--primary-light)] hover:border-[var(--primary)] transition-colors"
            >
              <span aria-hidden="true">←</span>
              <span>아카이브 목록으로</span>
            </Link>
            <span className="text-xs text-[var(--text-subtle)]">
              {SITE_CONFIG.name} · Archive
            </span>
          </div>
        </div>
      </article>
    </DetailChrome>
  );
}

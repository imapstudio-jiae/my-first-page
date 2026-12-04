import type { MetadataRoute } from "next";
import { NOTICE_ITEMS } from "@/data/notices";
import { ARCHIVE_ITEMS } from "@/data/archive";
import { SITE_CONFIG } from "@/data/site-config";

/**
 * "2026.12.04" / "2014.09" 같은 표기를 검색엔진이 읽는 날짜로 바꿉니다.
 * 정확한 날짜가 없으면 그 달 1일로 둡니다.
 */
function toDate(value: string): Date {
  const matched = value.match(/^(\d{4})\.(\d{2})(?:\.(\d{2}))?$/);
  if (!matched) return new Date();
  const [, year, month, day] = matched;
  return new Date(`${year}-${month}-${day ?? "01"}T09:00:00+09:00`);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.baseUrl;

  const noticeEntries: MetadataRoute.Sitemap = NOTICE_ITEMS.map((notice) => ({
    url: `${baseUrl}/notices/${notice.id}`,
    lastModified: toDate(notice.date),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const archiveEntries: MetadataRoute.Sitemap = ARCHIVE_ITEMS.map((item) => ({
    url: `${baseUrl}/archive/${item.id}`,
    lastModified: toDate(item.date),
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...noticeEntries,
    ...archiveEntries,
  ];
}

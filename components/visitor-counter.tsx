"use client";

import { useEffect, useState } from "react";

/**
 * JI.Stage 푸터 방문자 누적 카운터
 * ──────────────────────────────────────────────────
 * 저장 위치: 기존 Supabase 프로젝트(kntrffydktjflvgttnlt)의 studio_schedule 테이블
 *   - 방문 1건 = 1행(append-only), key = visit.jistage.<KST YYYYMMDD>.<고유값>
 *   - 오늘 = visit.jistage.<오늘>.* 행 수, 전체 = visit.jistage.* 행 수
 *   - 같은 기기·같은 날은 localStorage 기록으로 1회만 기록
 */

const SUPABASE_URL = "https://kntrffydktjflvgttnlt.supabase.co";
const SUPABASE_KEY = "sb_publishable_WBNiCS21h_NTVBLOnKNJiw_o0R8BPc3";
const TABLE = "studio_schedule";
const KEY_PREFIX = "visit.";

const PROD_HOSTS = ["jistage.kr", "www.jistage.kr"];
const SITE_KEY = "jistage";

function kstToday(): string {
  const d = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

function baseHeaders(prefer?: string): Record<string, string> {
  const h: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  };
  if (prefer) h.Prefer = prefer;
  return h;
}

function storage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {
    /* 접근 차단 환경 */
  }
  try {
    if (typeof window !== "undefined" && window.sessionStorage) return window.sessionStorage;
  } catch {
    /* 접근 차단 환경 */
  }
  return null;
}

async function recordVisit(namespace: string) {
  const day = kstToday();
  const store = storage();
  const seenKey = `imap.vc.${namespace}.${day}`;
  try {
    if (store?.getItem(seenKey) === "1") return;
    store?.setItem(seenKey, "1");
  } catch {
    /* 저장 실패 시에도 집계는 진행 */
  }

  const uniq = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const payload = [
    {
      key: `${KEY_PREFIX}${namespace}.${day}.${uniq}`,
      data: { t: new Date().toISOString(), p: window.location.pathname },
      updated_at: new Date().toISOString(),
    },
  ];

  try {
    await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
      method: "POST",
      headers: { ...baseHeaders("return=minimal"), "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    /* 기록 실패는 화면에 알리지 않음 */
  }
}

async function countRows(keyPattern: string): Promise<number> {
  const url =
    `${SUPABASE_URL}/rest/v1/${TABLE}` +
    `?select=key&key=like.${encodeURIComponent(keyPattern)}&limit=1`;
  const res = await fetch(url, { headers: baseHeaders("count=exact"), cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const range = res.headers.get("Content-Range") || "";
  const m = range.match(/\/(\d+)\s*$/);
  if (!m) throw new Error("no count");
  return Number(m[1]);
}

export default function VisitorCounter() {
  const [counts, setCounts] = useState<{ today: number; total: number } | null>(null);

  useEffect(() => {
    let alive = true;
    const prodHost = PROD_HOSTS.includes(window.location.hostname);
    const testMode = new URLSearchParams(window.location.search).get("countertest") === "1";
    // 미리보기 시험(?countertest=1)은 운영 숫자를 건드리지 않도록 별도 저장소 사용
    const namespace = prodHost ? SITE_KEY : `${SITE_KEY}-preview`;
    const shouldCount = prodHost || testMode;
    const day = kstToday();
    const base = `${KEY_PREFIX}${namespace}.`;

    (async () => {
      try {
        if (shouldCount) await recordVisit(namespace);
        const [today, total] = await Promise.all([
          countRows(`${base}${day}.*`),
          countRows(`${base}*`),
        ]);
        if (alive) setCounts({ today, total });
      } catch {
        if (alive) setCounts(null);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  if (!counts) return null;

  return (
    <div
      data-visitor-counter
      data-site-key="jistage"
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs text-[var(--text-subtle)] whitespace-nowrap shadow-2xs"
      aria-label={`방문자 수: 오늘 ${counts.today.toLocaleString("ko-KR")}명, 전체 ${counts.total.toLocaleString("ko-KR")}명`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full bg-[var(--secondary)] shrink-0"
        aria-hidden="true"
      />
      <span>
        오늘{" "}
        <strong className="font-bold text-[var(--text-main)] tabular-nums">
          {counts.today.toLocaleString("ko-KR")}
        </strong>
      </span>
      <span className="text-[var(--border-strong)]" aria-hidden="true">
        ·
      </span>
      <span>
        전체{" "}
        <strong className="font-bold text-[var(--text-main)] tabular-nums">
          {counts.total.toLocaleString("ko-KR")}
        </strong>
      </span>
    </div>
  );
}

// 사이트 기본 정보 및 소셜 미디어 링크 설정
// 이곳에서 인스타그램, 유튜브, 네이버 블로그 주소와 스튜디오 링크를 손쉽게 수정하실 수 있습니다.

export interface SocialLink {
  name: string;
  url: string;
  handle: string;
  description: string;
}

export type PageTab = "home" | "about" | "classes" | "b2b" | "notices" | "archive" | "faq";

export interface NavItem {
  tab: PageTab;
  label: string;
  href: string;
  desc: string;
  isExternal?: boolean;
}

export const SITE_CONFIG = {
  name: "JI.Stage",
  // 운영 주소 (검색 메타데이터·사이트맵의 기준 주소)
  baseUrl: "https://www.jistage.kr",
  brandTitle: "JI.Stage",
  tagline: "음악과 움직임을 통해 일상에 새로운 감각을 더합니다",
  description:
    "IMAP 스튜디오가 제안하는 일상의 음악과 연습, 그리고 문화 기획 프로그램 파트 JI.Stage",
  email: "jeje423914@gmail.com",
  phone: "010-0000-0000",
  location: "서울시",

  // 추후 서브도메인으로 연결할 IMAP STUDIO 링크 (필요 시 사용)
  imapStudioUrl: "https://imap.jistage.kr",

  // 외부 소셜 미디어 연결 링크
  social: {
    youtube: {
      name: "유튜브",
      url: "https://www.youtube.com/@imapstudio",
      handle: "@imapstudio",
      description: "연주 영상, 발레·댄스 기록, 일상 브이로그",
    },
    instagram: {
      name: "인스타그램",
      url: "https://www.instagram.com/jiaemuya",
      handle: "@jiaemuya",
      description: "일상, 발레·댄스 모먼트, 문화 모임 소식",
    },
    naverBlog: {
      name: "네이버 블로그",
      url: "https://blog.naver.com/imapstudio",
      handle: "imapstudio 블로그",
      description: "독서 앙상블 후기, 긴 호흡의 생각과 기록",
    },
  },

  // 메인 내비게이션 메뉴 (7대 전용 뷰)
  navItems: [
    { tab: "home", label: "홈", href: "#home", desc: "메인 & 핵심 무대" },
    { tab: "about", label: "Stage 소개", href: "#about", desc: "기획 철학 & 강사진" },
    { tab: "classes", label: "클래스 안내", href: "#classes", desc: "클래스 라인업 · 공간 안내" },
    { tab: "b2b", label: "기관·기업 출강", href: "#b2b", desc: "맞춤형 문화 기획" },
    { tab: "notices", label: "공지·소식", href: "#notices", desc: "모집 · 출강 · 기획 소식" },
    { tab: "archive", label: "아카이브", href: "#archive", desc: "유튜브 영상 & 블로그" },
    { tab: "faq", label: "FAQ", href: "#faq", desc: "자주 묻는 질문" },
  ] as NavItem[],
};

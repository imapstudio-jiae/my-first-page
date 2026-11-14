// ============================================================================
// [이달의 하이라이트 큐레이션 배너 데이터]
// ----------------------------------------------------------------------------
// 비개발자분도 이 파일만 수정하시면 메인 화면 슬라이드 배너의 포스터, 문구, 일정을
// 아주 쉽게 교체하실 수 있습니다. (레이아웃 코드는 수정할 필요가 없습니다.)
//
// [수정 방법]
// 1. 이미지 변경: public 폴더에 새 이미지를 넣은 뒤 image 경로를 "/파일명.jpg"로 바꾸세요.
// 2. 문구 변경: label(분류), title(큰 제목), subtitle(일정 및 안내 문구)를 수정하세요.
// 3. 슬라이드 추가/삭제: 중괄호 { ... } 블록을 복사해 추가하거나 삭제하시면 됩니다.
// ============================================================================

export interface HighlightSlide {
  id: string;
  label: string;    // 상단 분류 라벨 (예: 이달의 특별 무대)
  title: string;    // 배너 큰 제목
  subtitle: string; // 일정, 장소, 한 줄 소개
  image: string;    // public 폴더 내 이미지 경로 (예: "/jistage_hero.jpg")
}

// 여기에서 이미지와 문구만 수정하세요!
export const HIGHLIGHT_SLIDES: HighlightSlide[] = [
  {
    id: "highlight-1",
    label: "이달의 특별 무대",
    title: "이야기가 있는 연주",
    subtitle: "2026. 11. 28 (토) 저녁 7시",
    image: "/banner_studio.png",
  },
  {
    id: "highlight-2",
    label: "이달의 책과 이야기",
    title: "글과 연주를 잇는 시간",
    subtitle: "좋아하는 글이나 시낭송",
    image: "/banner_book.jpg",
  },
  {
    id: "highlight-3",
    label: "신규 클래스 오픈",
    title: "음악 & 이완 스트레칭",
    subtitle: "부드러운 어쿠스틱 선율과 함께 몸의 긴장을 푸는 힐링 시간",
    image: "/banner_movement.jpg",
  },
];


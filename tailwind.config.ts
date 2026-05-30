import type { Config } from "tailwindcss";

// DESIGN.md — Apple "photography-first" 디자인 시스템 토큰
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    // 반경 스케일 전체 교체 (Apple: none/xs/sm/md/lg/pill)
    borderRadius: {
      none: "0px",
      xs: "5px",
      sm: "8px",
      md: "11px",
      lg: "18px",
      xl: "18px",
      "2xl": "18px",
      "3xl": "24px",
      pill: "9999px",
      full: "9999px",
    },
    extend: {
      colors: {
        // 단일 액센트 — Action Blue (유일한 "클릭" 신호)
        action: {
          DEFAULT: "#0066cc",
          focus: "#0071e3",
          sky: "#2997ff", // 다크 표면 위 인라인 링크
        },
        // 잉크(텍스트) — 순흑 대신 near-black
        ink: {
          DEFAULT: "#1d1d1f",
          80: "#333333",
          48: "#7a7a7a",
        },
        // 서피스
        parchment: "#f5f5f7", // 시그니처 오프화이트
        pearl: "#fafafc", // 고스트 버튼 필
        tile: {
          1: "#272729",
          2: "#2a2a2c",
          3: "#252527",
        },
        // 헤어라인
        hairline: "#e0e0e0",
        divider: "#f0f0f0",
        "body-muted": "#cccccc", // 다크 위 보조 텍스트
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Text",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
      letterSpacing: {
        "apple-display": "-0.02em", // 헤드라인 "Apple tight"
        "apple-body": "-0.374px",
      },
      boxShadow: {
        // 시스템 전체 유일한 그림자 — 제품 이미지 전용
        product: "rgba(0, 0, 0, 0.22) 3px 5px 30px 0px",
      },
    },
  },
  plugins: [],
};

export default config;

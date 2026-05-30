// 공용 상수 & 헬퍼

export const CATEGORIES = [
  "생산성",
  "AI/챗봇",
  "커뮤니티/SNS",
  "커머스",
  "교육",
  "헬스/운동",
  "금융/가계부",
  "콘텐츠/미디어",
  "개발자도구",
  "기타",
] as const;

// 단일 액센트 원칙: 상태는 잉크 톤만으로 구분 (런칭만 강조 필 처리)
export const STATUS_META: Record<
  string,
  { label: string; emoji: string; className: string }
> = {
  idea: { label: "아이디어", emoji: "💡", className: "bg-parchment text-ink-48" },
  wip: { label: "개발 중", emoji: "🛠️", className: "bg-parchment text-ink-80" },
  launched: { label: "런칭", emoji: "🚀", className: "bg-ink text-white" },
};

export type Kpi = { name: string; target: string; current: string };

// SQLite에는 배열 타입이 없어 JSON 문자열로 저장 → 안전 파싱
export function parseList(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function parseKpis(json: string | null | undefined): Kpi[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    if (!Array.isArray(v)) return [];
    return v
      .map((k) => ({
        name: String(k?.name ?? ""),
        target: String(k?.target ?? ""),
        current: String(k?.current ?? ""),
      }))
      .filter((k) => k.name);
  } catch {
    return [];
  }
}

// "태그1, 태그2" 또는 줄바꿈 입력 → 문자열 배열
export function splitTags(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export function timeAgo(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "방금 전";
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}일 전`;
  const mo = Math.floor(d / 30);
  return `${mo}개월 전`;
}

export function initialOf(nickname: string): string {
  return nickname.trim().charAt(0).toUpperCase() || "?";
}

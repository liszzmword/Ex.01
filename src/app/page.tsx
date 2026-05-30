import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/util";
import ProjectCard from "@/components/ProjectCard";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "latest", label: "최신" },
  { key: "popular", label: "인기" },
  { key: "wanted", label: "🙋 피드백 기다리는 중" },
] as const;

export default async function HomePage({
  searchParams,
}: {
  searchParams: { tab?: string; category?: string };
}) {
  const user = await getCurrentUser();
  const tab = TABS.find((t) => t.key === searchParams.tab)?.key ?? "latest";
  const category = searchParams.category;

  const where: Prisma.ProjectWhereInput = {};
  if (category) where.category = category;
  if (tab === "wanted") where.feedbackWanted = true;

  let orderBy: Prisma.ProjectOrderByWithRelationInput[] = [{ createdAt: "desc" }];
  if (tab === "popular") orderBy = [{ reactions: { _count: "desc" } }, { createdAt: "desc" }];
  if (tab === "wanted") orderBy = [{ boostedAt: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }];

  const projects = await prisma.project.findMany({
    where,
    orderBy,
    take: 48,
    include: {
      owner: { select: { nickname: true } },
      _count: { select: { feedbacks: true, reactions: true } },
    },
  });

  const total = await prisma.project.count();

  const qs = (next: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { tab, category, ...next };
    if (merged.tab && merged.tab !== "latest") sp.set("tab", merged.tab);
    if (merged.category) sp.set("category", merged.category);
    const s = sp.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <div>
      {/* 히어로 — 다크 풀블리드 타일 */}
      <section className="-mx-5 mb-10 bg-ink px-5 py-20 text-center text-white sm:py-24">
        <p className="mb-4 text-[14px] tracking-[-0.224px] text-body-muted">바이브코딩 프로젝트 갤러리</p>
        <h1 className="display mx-auto max-w-3xl text-[40px] !leading-[1.08] text-white sm:text-[56px]">
          만든 걸 올리면, 다음에 더 잘 만들 인사이트가 돌아옵니다.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[19px] leading-snug text-body-muted">
          노코드·AI로 만든 서비스를 기록하고, 빌더끼리 피드백을 주고받는 커뮤니티예요. 미완성·실험작도 환영합니다.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={user ? "/projects/new" : "/login?next=/projects/new"} className="btn-primary">
            내 프로젝트 올리기
          </Link>
          <Link href="/?tab=wanted" className="btn rounded-pill px-[22px] py-3 text-action-sky ring-1 ring-inset ring-white/25 hover:ring-white/50">
            피드백 도와주기 ↗
          </Link>
        </div>
      </section>

      {/* 탭 */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={qs({ tab: t.key })}
            className={`chip px-3.5 py-1.5 text-[14px] ${
              tab === t.key ? "bg-ink text-white" : "bg-white text-ink-80 ring-1 ring-inset ring-hairline"
            }`}
          >
            {t.label}
          </Link>
        ))}
        <span className="ml-auto text-[12px] text-ink-48">총 {total}개 프로젝트</span>
      </div>

      {/* 카테고리 필터 */}
      <div className="mb-8 flex flex-wrap gap-1.5">
        <Link href={qs({ category: undefined })} className={`chip px-2.5 py-1 ${!category ? "bg-action text-white" : "bg-white text-ink-48 ring-1 ring-inset ring-hairline"}`}>
          전체
        </Link>
        {CATEGORIES.map((c) => (
          <Link key={c} href={qs({ category: c })} className={`chip px-2.5 py-1 ${category === c ? "bg-action text-white" : "bg-white text-ink-48 ring-1 ring-inset ring-hairline"}`}>
            {c}
          </Link>
        ))}
      </div>

      {/* 그리드 */}
      {projects.length === 0 ? (
        <div className="card grid place-items-center gap-3 px-6 py-20 text-center">
          <p className="text-4xl">🌱</p>
          <p className="text-[19px] font-semibold text-ink">아직 프로젝트가 없어요</p>
          <p className="text-[15px] text-ink-48">가장 먼저 만든 걸 공유해 보세요.</p>
          <Link href={user ? "/projects/new" : "/login?next=/projects/new"} className="btn-primary mt-2">
            첫 프로젝트 올리기
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}

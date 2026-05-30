import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parseList, initialOf } from "@/lib/util";
import ProjectCard from "@/components/ProjectCard";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: { nickname: string };
}) {
  const nickname = decodeURIComponent(params.nickname);
  const me = await getCurrentUser();

  const user = await prisma.user.findUnique({
    where: { nickname },
    include: {
      projects: {
        orderBy: { createdAt: "desc" },
        include: {
          owner: { select: { nickname: true } },
          _count: { select: { feedbacks: true, reactions: true } },
        },
      },
      _count: { select: { feedbacks: true } }, // 내가 남에게 준 피드백 수
    },
  });
  if (!user) notFound();

  // 내 프로젝트들이 받은 피드백 총합
  const receivedFeedback = await prisma.feedback.count({
    where: { project: { ownerId: user.id } },
  });
  const helpfulGiven = await prisma.feedback.count({
    where: { authorId: user.id, markedHelpful: true },
  });
  const tools = parseList(user.tools);
  const isMe = me?.id === user.id;

  return (
    <div>
      {/* 프로필 헤더 */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-parchment text-2xl font-semibold text-ink-80">
            {initialOf(user.nickname)}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold text-ink">{user.nickname}</h1>
            <p className="mt-0.5 text-sm text-ink-48">{user.bio || "바이브코딩으로 무언가 만드는 빌더"}</p>
            {tools.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tools.map((t) => <span key={t} className="chip bg-parchment text-ink-80">{t}</span>)}
              </div>
            )}
          </div>
          {isMe && <Link href="/projects/new" className="btn-primary shrink-0">+ 프로젝트</Link>}
        </div>

        {/* 활동 지표 */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="크레딧" value={`⚡ ${user.credit}`} />
          <Stat label="프로젝트" value={`${user.projects.length}`} />
          <Stat label="준 피드백" value={`${user._count.feedbacks}`} />
          <Stat label="받은 피드백" value={`${receivedFeedback}`} />
        </div>
        {helpfulGiven > 0 && (
          <p className="mt-3 text-center text-xs text-ink-80">
            👍 받은 “도움됐어요” {helpfulGiven}개 — 좋은 피드백을 주는 빌더예요!
          </p>
        )}
      </div>

      {/* 프로젝트 목록 */}
      <h2 className="mb-3 mt-8 text-lg font-semibold text-ink">
        {isMe ? "내 프로젝트" : `${user.nickname}님의 프로젝트`}
      </h2>
      {user.projects.length === 0 ? (
        <div className="card grid place-items-center gap-2 p-12 text-center text-sm text-ink-48">
          아직 올린 프로젝트가 없어요.
          {isMe && <Link href="/projects/new" className="btn-primary mt-2">첫 프로젝트 올리기</Link>}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {user.projects.map((p) => <ProjectCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-parchment p-3 text-center">
      <p className="text-lg font-semibold text-ink">{value}</p>
      <p className="text-xs text-ink-48">{label}</p>
    </div>
  );
}

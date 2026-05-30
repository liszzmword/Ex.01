import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { STATUS_META, timeAgo, initialOf } from "@/lib/util";
import { InfoNotice } from "@/components/Notice";

export const dynamic = "force-dynamic";

export default async function QueuePage() {
  const user = await getCurrentUser();
  const projects = await prisma.project.findMany({
    where: { feedbackWanted: true },
    orderBy: [{ boostedAt: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }],
    take: 50,
    include: {
      owner: { select: { nickname: true } },
      _count: { select: { feedbacks: true } },
    },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-ink">피드백 큐</h1>
      <p className="mt-1 text-sm text-ink-48">
        지금 피드백을 기다리는 프로젝트예요. 오래 기다린 순서로 보여줘요. 하나만 도와주면 크레딧 +1!
      </p>

      <div className="mt-4">
        <InfoNotice>
          {user ? (
            <>현재 내 크레딧 <b>⚡{user.credit}</b> · 피드백을 남길수록 늘어나고, 내 프로젝트를 큐 상단에 올릴 때 사용해요.</>
          ) : (
            <><Link href="/login?next=/queue" className="font-semibold underline">로그인</Link>하고 피드백을 남기면 크레딧이 쌓여요.</>
          )}
        </InfoNotice>
      </div>

      <div className="mt-5 space-y-3">
        {projects.length === 0 && (
          <p className="card p-8 text-center text-sm text-ink-48">지금은 피드백을 기다리는 프로젝트가 없어요.</p>
        )}
        {projects.map((p, i) => {
          const status = STATUS_META[p.status] ?? STATUS_META.wip;
          return (
            <Link key={p.id} href={`/projects/${p.id}`} className="card flex items-center gap-4 p-4 transition active:scale-[0.99]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-sm font-semibold text-white">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {p.boostedAt && <span className="chip-ink">⚡ 부스트됨</span>}
                  <span className={`chip ${status.className}`}>{status.emoji} {status.label}</span>
                </div>
                <p className="mt-1 truncate font-semibold text-ink">{p.title}</p>
                <p className="truncate text-sm text-ink-48">
                  {p.pinnedQuestion ? `“${p.pinnedQuestion}”` : p.oneLiner}
                </p>
              </div>
              <div className="shrink-0 text-right text-xs text-ink-48">
                <p className="flex items-center justify-end gap-1">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-parchment text-[10px] font-semibold text-ink-80">
                    {initialOf(p.owner.nickname)}
                  </span>
                  {p.owner.nickname}
                </p>
                <p className="mt-1">💬 {p._count.feedbacks} · {timeAgo(p.createdAt)} 대기</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

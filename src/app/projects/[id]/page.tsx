import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  parseList,
  parseKpis,
  STATUS_META,
  timeAgo,
  initialOf,
} from "@/lib/util";
import { ErrorNotice } from "@/components/Notice";
import {
  submitFeedbackAction,
  markHelpfulAction,
  boostProjectAction,
  toggleCheerAction,
} from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { error?: string };
}) {
  const user = await getCurrentUser();
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      owner: { select: { nickname: true, bio: true } },
      feedbacks: { include: { author: { select: { nickname: true } } }, orderBy: { createdAt: "desc" } },
      reactions: true,
    },
  });
  if (!project) notFound();

  const status = STATUS_META[project.status] ?? STATUS_META.wip;
  const personas = parseList(project.personaTags);
  const tools = parseList(project.tools);
  const kpis = parseKpis(project.kpis);

  const isOwner = user?.id === project.ownerId;
  const cheered = !!user && project.reactions.some((r) => r.userId === user.id && r.type === "cheer");
  const alreadyGave = !!user && project.feedbacks.some((f) => f.authorId === user.id);
  const cheerCount = project.reactions.filter((r) => r.type === "cheer").length;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="mb-4 inline-block text-sm text-ink-48 hover:text-ink-80">← 둘러보기</Link>
      <ErrorNotice message={searchParams.error} />

      {/* 히어로 */}
      <div className="card overflow-hidden">
        <div className="relative aspect-[21/9] w-full bg-parchment">
          {project.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.thumbnail} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-4xl font-semibold text-ink-80/30">
              {project.title}
            </div>
          )}
        </div>
        <div className="p-6">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className={`chip ${status.className}`}>{status.emoji} {status.label}</span>
            <span className="chip bg-parchment text-ink-48">{project.category}</span>
            {project.feedbackWanted && <span className="chip-ink">🙋 피드백 요청 중</span>}
          </div>
          <h1 className="display text-[34px] !leading-tight">{project.title}</h1>
          <p className="mt-1 text-ink-48">{project.oneLiner}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <Link href={`/u/${encodeURIComponent(project.owner.nickname)}`} className="flex items-center gap-1.5 font-medium text-ink-80 hover:text-action">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-parchment text-xs font-bold text-ink-80">
                {initialOf(project.owner.nickname)}
              </span>
              {project.owner.nickname}
            </Link>
            <span className="text-ink-48">·</span>
            <span className="text-ink-48">{timeAgo(project.createdAt)}</span>
            {project.serviceUrl && (
              <a href={project.serviceUrl} target="_blank" rel="noreferrer" className="ml-auto btn-secondary py-2 text-[14px]">
                서비스 열기 ↗
              </a>
            )}
          </div>

          {/* 액션 바 */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-divider pt-4">
            <form action={toggleCheerAction}>
              <input type="hidden" name="projectId" value={project.id} />
              <button className={cheered ? "btn-primary py-2 text-[14px]" : "btn-pearl"}>
                👏 응원 {cheerCount > 0 && cheerCount}
              </button>
            </form>
            <a href="#feedbacks" className="btn-pearl">💬 피드백 {project.feedbacks.length}</a>
            {isOwner && (
              <form action={boostProjectAction} className="ml-auto">
                <input type="hidden" name="projectId" value={project.id} />
                <button className="btn-dark" title="크레딧 1개를 써서 피드백 큐 맨 위로 올립니다">
                  ⚡ 피드백 큐 부스트 (크레딧 1)
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* 콕 집어 물어본 질문 */}
      {project.pinnedQuestion && (
        <div className="mt-4 rounded-lg bg-parchment p-5">
          <p className="text-[12px] font-semibold tracking-[-0.12px] text-ink-48">빌더가 콕 집어 물어봤어요</p>
          <p className="mt-1.5 text-[19px] font-medium text-ink">“{project.pinnedQuestion}”</p>
        </div>
      )}

      {/* 구조화 기록 */}
      <div className="mt-4 space-y-4">
        <Section n="①" title="무엇을 만들었나" body={project.whatBuilt} />
        <Section n="②" title="왜 만들었나 — 해결하려는 문제" body={project.whyBuilt} highlight />
        <div className="card p-5">
          <p className="text-[12px] font-semibold tracking-[-0.12px] text-ink-48">③ 주 페르소나</p>
          {personas.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {personas.map((t) => <span key={t} className="chip bg-parchment text-ink-80">#{t}</span>)}
            </div>
          )}
          {project.personaDetail && <p className="mt-2 whitespace-pre-wrap text-ink-80">{project.personaDetail}</p>}
        </div>
        <Section n="④" title="어떤 상황에서 사용하나" body={project.useSituation} />

        {/* KPI */}
        {kpis.length > 0 && (
          <div className="card p-5">
            <p className="text-[12px] font-semibold tracking-[-0.12px] text-ink-48">⑤ 주요 KPI</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {kpis.map((k, i) => (
                <div key={i} className="rounded-xl bg-parchment p-3">
                  <p className="text-sm font-semibold text-ink-80">{k.name}</p>
                  <p className="mt-1 text-sm text-ink-48">
                    {k.current && <span className="font-semibold text-ink">{k.current}</span>}
                    {k.current && k.target && " / "}
                    {k.target && <span>목표 {k.target}</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <Section n="⑥" title="실제 사용자 피드백" body={project.userFeedback} />

        {tools.length > 0 && (
          <div className="card p-5">
            <p className="text-xs font-bold text-ink-48">사용한 툴</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tools.map((t) => <span key={t} className="chip bg-parchment text-ink-80">{t}</span>)}
            </div>
          </div>
        )}
      </div>

      {/* 피드백 섹션 */}
      <div id="feedbacks" className="mt-8 scroll-mt-20">
        <h2 className="text-lg font-semibold text-ink">피드백 {project.feedbacks.length}</h2>

        {/* 작성 폼 */}
        {!user ? (
          <div className="card mt-3 p-5 text-sm text-ink-48">
            <Link href={`/login?next=/projects/${project.id}`} className="link font-semibold">로그인</Link>
            하면 피드백을 남기고 크레딧을 받을 수 있어요.
          </div>
        ) : isOwner ? (
          <div className="card mt-3 p-5 text-sm text-ink-48">내 프로젝트예요. 받은 피드백에 “도움됐어요”를 눌러 작성자에게 크레딧을 돌려줄 수 있어요.</div>
        ) : alreadyGave ? (
          <div className="card mt-3 p-5 text-[14px] text-ink-80">✅ 이 프로젝트에 피드백을 남기셨어요. 크레딧 +1!</div>
        ) : (
          <form action={submitFeedbackAction} className="card mt-3 space-y-3 p-5">
            <input type="hidden" name="projectId" value={project.id} />
            <p className="text-sm text-ink-48">구조화 피드백을 남기면 <b className="font-semibold text-ink">크레딧 +1</b> 적립돼요.</p>
            <div>
              <label className="label mb-1">① 첫인상은 어땠나요?</label>
              <textarea name="firstImpression" className="input min-h-[60px]" placeholder="예: 한 줄 소개만 보고도 뭘 하는지 바로 이해됐어요." />
            </div>
            <div>
              <label className="label mb-1">② 페르소나/문제 정의에 공감되나요?</label>
              <textarea name="empathy" className="input min-h-[60px]" placeholder="예: 작심삼일러 타깃이 명확해서 좋아요. 다만 가격대가 궁금해지네요." />
            </div>
            <div>
              <label className="label mb-1">③ 개선 제안 한 가지</label>
              <textarea name="suggestion" className="input min-h-[60px]" placeholder="예: 온보딩에서 예시 영수증 한 장을 미리 넣어두면 좋겠어요." />
            </div>
            <div>
              <label className="label mb-1">④ 한 줄 응원 <span className="font-normal text-ink-48">(선택)</span></label>
              <input name="cheer" className="input" placeholder="계속 만들어 주세요! 응원합니다 🙌" />
            </div>
            <button className="btn-primary">피드백 남기고 크레딧 받기 ⚡</button>
          </form>
        )}

        {/* 피드백 목록 */}
        <div className="mt-4 space-y-3">
          {project.feedbacks.length === 0 && (
            <p className="card p-6 text-center text-sm text-ink-48">아직 피드백이 없어요. 첫 피드백을 남겨보세요!</p>
          )}
          {project.feedbacks.map((f) => (
            <div key={f.id} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-80">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-parchment text-xs font-bold text-ink-48">
                    {initialOf(f.author.nickname)}
                  </span>
                  {f.author.nickname}
                  <span className="font-normal text-ink-48">· {timeAgo(f.createdAt)}</span>
                </span>
                {f.markedHelpful ? (
                  <span className="chip-ink">✅ 도움됐어요</span>
                ) : isOwner ? (
                  <form action={markHelpfulAction}>
                    <input type="hidden" name="feedbackId" value={f.id} />
                    <button className="chip bg-parchment text-ink-80 hover:bg-ink hover:text-white">👍 도움됐어요 (크레딧 환원)</button>
                  </form>
                ) : null}
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <FbRow label="첫인상" body={f.firstImpression} />
                <FbRow label="공감" body={f.empathy} />
                <FbRow label="제안" body={f.suggestion} />
                {f.cheer && <FbRow label="응원" body={f.cheer} />}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Section({ n, title, body, highlight }: { n: string; title: string; body: string; highlight?: boolean }) {
  if (!body) return null;
  return (
    <div className={`card p-5 ${highlight ? "bg-parchment ring-transparent" : ""}`}>
      <p className="text-[12px] font-semibold tracking-[-0.12px] text-ink-48">{n} {title}</p>
      <p className="mt-2 whitespace-pre-wrap text-ink-80">{body}</p>
    </div>
  );
}

function FbRow({ label, body }: { label: string; body: string }) {
  if (!body) return null;
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-xs font-bold text-ink-48">{label}</dt>
      <dd className="whitespace-pre-wrap text-ink-80">{body}</dd>
    </div>
  );
}

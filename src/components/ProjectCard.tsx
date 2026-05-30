import Link from "next/link";
import { parseList, STATUS_META, timeAgo, initialOf } from "@/lib/util";

export type ProjectCardData = {
  id: string;
  title: string;
  oneLiner: string;
  category: string;
  thumbnail: string;
  status: string;
  personaTags: string;
  feedbackWanted: boolean;
  createdAt: Date;
  owner: { nickname: string };
  _count: { feedbacks: number; reactions: number };
};

export default function ProjectCard({ p }: { p: ProjectCardData }) {
  const status = STATUS_META[p.status] ?? STATUS_META.wip;
  const personas = parseList(p.personaTags).slice(0, 2);

  return (
    <Link
      href={`/projects/${p.id}`}
      className="card group flex flex-col overflow-hidden transition active:scale-[0.99]"
    >
      <div className="relative m-3 mb-0 aspect-[16/10] w-auto overflow-hidden rounded-sm bg-parchment">
        {p.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.thumbnail} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="display grid h-full place-items-center px-4 text-center text-[22px] text-ink-48/50">
            {p.title.slice(0, 12)}
          </div>
        )}
        {p.feedbackWanted && (
          <span className="chip-ink absolute left-2 top-2">🙋 피드백 요청 중</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5">
          <span className={`chip ${status.className}`}>{status.emoji} {status.label}</span>
          <span className="chip-neutral">{p.category}</span>
        </div>

        <h3 className="text-[17px] font-semibold leading-snug tracking-apple-body text-ink line-clamp-1">{p.title}</h3>
        <p className="text-[14px] leading-snug text-ink-48 line-clamp-2">{p.oneLiner}</p>

        {personas.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {personas.map((t) => (
              <span key={t} className="chip-neutral">#{t}</span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-2 text-[12px] text-ink-48">
          <span className="flex items-center gap-1.5">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-parchment text-[10px] font-semibold text-ink-80">
              {initialOf(p.owner.nickname)}
            </span>
            {p.owner.nickname}
          </span>
          <span>💬 {p._count.feedbacks} · 👏 {p._count.reactions} · {timeAgo(p.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

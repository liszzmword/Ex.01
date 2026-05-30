import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import { initialOf } from "@/lib/util";

export const metadata: Metadata = {
  title: "빌드로그 BuildLog — 바이브코딩 프로젝트 갤러리",
  description:
    "만든 걸 올리면, 다음에 더 잘 만들 인사이트가 돌아온다. 비개발자 빌더를 위한 기획 기록 + 피드백 교환 커뮤니티.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <html lang="ko">
      <body>
        {/* 글로벌 내비 — 순흑 슬림 바 */}
        <header className="sticky top-0 z-20 bg-black/95 backdrop-blur-md backdrop-saturate-150">
          <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5">
            <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-apple-display text-white">
              <span className="grid h-6 w-6 place-items-center rounded-sm bg-white text-[13px] font-bold text-black">B</span>
              <span>빌드로그</span>
            </Link>
            <nav className="flex items-center gap-1 text-[12px] tracking-[-0.12px] text-white/80">
              <Link href="/" className="rounded-sm px-3 py-1.5 hover:text-white">둘러보기</Link>
              <Link href="/queue" className="rounded-sm px-3 py-1.5 hover:text-white">피드백 큐</Link>
              {user ? (
                <>
                  <Link href="/projects/new" className="btn-primary ml-2 px-4 py-2 text-[14px]">+ 프로젝트</Link>
                  <Link
                    href={`/u/${encodeURIComponent(user.nickname)}`}
                    className="ml-1 flex items-center gap-1.5 rounded-sm px-2 py-1.5"
                    title="내 프로필"
                  >
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-white/15 text-[11px] font-semibold text-white">
                      {initialOf(user.nickname)}
                    </span>
                    <span className="chip bg-white/15 text-white">⚡{user.credit}</span>
                  </Link>
                  <form action={logoutAction}>
                    <button className="rounded-sm px-2 py-1.5 text-white/50 hover:text-white">로그아웃</button>
                  </form>
                </>
              ) : (
                <Link href="/login" className="btn-primary ml-2 px-4 py-2 text-[14px]">로그인</Link>
              )}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>

        {/* 푸터 — 파치먼트 */}
        <footer className="mt-20 bg-parchment">
          <div className="mx-auto max-w-6xl px-5 py-16 text-[12px] tracking-[-0.12px] text-ink-48">
            빌드로그 · 바이브코딩으로 만든 걸 기록하고 피드백을 주고받는 곳 · MVP 데모
          </div>
        </footer>
      </body>
    </html>
  );
}

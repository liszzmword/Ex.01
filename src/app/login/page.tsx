import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { loginAction } from "@/lib/actions";
import { ErrorNotice } from "@/components/Notice";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  const user = await getCurrentUser();
  if (user) redirect(searchParams.next || "/");

  return (
    <div className="mx-auto max-w-sm py-10">
      <div className="card p-6">
        <h1 className="text-xl font-semibold text-ink">빌드로그 시작하기</h1>
        <p className="mt-1 text-sm text-ink-48">
          닉네임만 입력하면 바로 시작돼요. (없으면 자동으로 만들어집니다)
        </p>

        <div className="mt-5">
          <ErrorNotice message={searchParams.error} />
        </div>

        <form action={loginAction} className="space-y-3">
          <input type="hidden" name="next" value={searchParams.next ?? "/"} />
          <div>
            <label className="label mb-1" htmlFor="nickname">닉네임</label>
            <input
              id="nickname"
              name="nickname"
              className="input"
              placeholder="예: 주말빌더_민지"
              maxLength={20}
              autoFocus
              required
            />
          </div>
          <button className="btn-primary w-full">시작하기</button>
        </form>

        <p className="mt-4 text-center text-xs text-ink-48">
          MVP 데모용 간편 로그인입니다 · 비밀번호 없이 동작
        </p>
      </div>
    </div>
  );
}

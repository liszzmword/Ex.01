import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import WizardForm from "@/components/WizardForm";
import { ErrorNotice } from "@/components/Notice";

export const dynamic = "force-dynamic";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/projects/new");

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-ink">프로젝트 기록하기</h1>
        <p className="mt-1 text-sm text-ink-48">
          질문에 답하면 기획 기록이 완성돼요. 필수는 4개뿐, 나머지는 나중에 채워도 됩니다.
        </p>
      </div>
      <ErrorNotice message={searchParams.error} />
      <div className="card p-6">
        <WizardForm />
      </div>
    </div>
  );
}

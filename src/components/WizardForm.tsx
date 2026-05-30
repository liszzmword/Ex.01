"use client";

import { useState } from "react";
import { createProjectAction } from "@/lib/actions";
import { CATEGORIES } from "@/lib/util";

const STEPS = ["기본 정보", "무엇 & 왜", "누구 & 언제", "KPI & 반응", "피드백 요청"];

type KpiRow = { name: string; target: string; current: string };

export default function WizardForm() {
  const [step, setStep] = useState(0);
  const [kpis, setKpis] = useState<KpiRow[]>([{ name: "", target: "", current: "" }]);
  const last = STEPS.length - 1;

  const setKpi = (i: number, key: keyof KpiRow, v: string) =>
    setKpis((rows) => rows.map((r, idx) => (idx === i ? { ...r, [key]: v } : r)));

  return (
    <form action={createProjectAction}>
      {/* 진행 스텝퍼 */}
      <ol className="mb-6 flex flex-wrap gap-1.5 text-xs">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={`chip px-2.5 py-1 ${
              i === step
                ? "bg-action text-white"
                : i < step
                  ? "bg-parchment text-ink-80"
                  : "bg-parchment text-ink-48"
            }`}
          >
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {/* STEP 1 — 기본 정보 */}
      <section className={step === 0 ? "space-y-4" : "hidden"}>
        <Field label="프로젝트명" required hint="한눈에 들어오는 이름">
          <input name="title" className="input" placeholder="예: 주말 가계부" maxLength={60} />
        </Field>
        <Field label="한 줄 소개" required hint="한 문장으로 어떤 서비스인가요?">
          <input name="oneLiner" className="input" placeholder="예: 영수증 찍으면 자동으로 정리되는 가계부" maxLength={100} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="카테고리">
            <select name="category" className="input" defaultValue="기타">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="진행 상태">
            <select name="status" className="input" defaultValue="wip">
              <option value="idea">💡 아이디어</option>
              <option value="wip">🛠️ 개발 중</option>
              <option value="launched">🚀 런칭</option>
            </select>
          </Field>
        </div>
        <Field label="서비스 링크" hint="배포된 URL이 있다면">
          <input name="serviceUrl" className="input" placeholder="https://..." />
        </Field>
        <Field label="썸네일 이미지 URL" hint="비워두면 자동 생성">
          <input name="thumbnail" className="input" placeholder="https://...png" />
        </Field>
        <Field label="사용한 툴" hint="쉼표로 구분">
          <input name="tools" className="input" placeholder="예: Cursor, Lovable, Supabase" />
        </Field>
      </section>

      {/* STEP 2 — 무엇 & 왜 */}
      <section className={step === 1 ? "space-y-4" : "hidden"}>
        <Field label="① 무엇을 만들었나요?" hint="어떤 기능을 하는 서비스인지 자세히">
          <textarea name="whatBuilt" className="input min-h-[90px]" placeholder="예: 카메라로 영수증을 찍으면 OCR로 항목을 읽어 카테고리별로 자동 분류하고..." />
        </Field>
        <Field label="② 왜 만들었나요? (해결하려는 문제)" required hint="어떤 불편/문제를 풀려고 했나요?">
          <textarea name="whyBuilt" className="input min-h-[110px]" placeholder="예: 가계부 앱은 많지만 매번 직접 입력하는 게 귀찮아서 3일 만에 포기하게 된다. '입력 없는 가계부'가 필요했다." />
        </Field>
      </section>

      {/* STEP 3 — 누구 & 언제 */}
      <section className={step === 2 ? "space-y-4" : "hidden"}>
        <Field label="③ 주 페르소나 (태그)" hint="쉼표로 구분 — 예: 20대 직장인, 자취생">
          <input name="personaTags" className="input" placeholder="예: 사회초년생, 가계부 작심삼일러" />
        </Field>
        <Field label="③ 페르소나 상세" required hint="누구를 위한 건가요? 구체적으로">
          <textarea name="personaDetail" className="input min-h-[90px]" placeholder="예: 가계부를 쓰고 싶지만 매번 입력에 지쳐 포기한 20~30대 직장인" />
        </Field>
        <Field label="④ 어떤 상황에서 쓰나요?" hint="사용자가 이걸 켜는 순간/맥락">
          <textarea name="useSituation" className="input min-h-[90px]" placeholder="예: 점심 먹고 카페에서 결제한 직후, 영수증을 버리기 전에 30초 안에" />
        </Field>
      </section>

      {/* STEP 4 — KPI & 반응 */}
      <section className={step === 3 ? "space-y-4" : "hidden"}>
        <div>
          <p className="label">⑤ 주요 KPI <span className="font-normal text-ink-48">— 성공을 무엇으로 측정하나요?</span></p>
          <div className="mt-2 space-y-2">
            <div className="grid grid-cols-[1fr,90px,90px,32px] gap-2 px-1 text-xs text-ink-48">
              <span>지표명</span><span>목표</span><span>현재</span><span />
            </div>
            {kpis.map((row, i) => (
              <div key={i} className="grid grid-cols-[1fr,90px,90px,32px] gap-2">
                <input name="kpiName" value={row.name} onChange={(e) => setKpi(i, "name", e.target.value)} className="input" placeholder="예: 주간 활성 사용자" />
                <input name="kpiTarget" value={row.target} onChange={(e) => setKpi(i, "target", e.target.value)} className="input" placeholder="100명" />
                <input name="kpiCurrent" value={row.current} onChange={(e) => setKpi(i, "current", e.target.value)} className="input" placeholder="32명" />
                <button
                  type="button"
                  onClick={() => setKpis((r) => (r.length > 1 ? r.filter((_, idx) => idx !== i) : r))}
                  className="rounded-sm text-ink-48 hover:text-ink"
                  aria-label="삭제"
                >✕</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setKpis((r) => [...r, { name: "", target: "", current: "" }])} className="mt-2 text-[14px] font-medium text-action hover:underline">
            + KPI 추가
          </button>
        </div>
        <Field label="⑥ 실제 사용자 피드백" hint="써본 사람 반응 — 런칭 후 업데이트해도 좋아요">
          <textarea name="userFeedback" className="input min-h-[90px]" placeholder="예: '입력 안 해도 돼서 처음으로 한 달을 채웠다'는 반응이 많았다." />
        </Field>
      </section>

      {/* STEP 5 — 피드백 요청 */}
      <section className={step === 4 ? "space-y-4" : "hidden"}>
        <label className="flex items-start gap-3 rounded-md border border-hairline p-4">
          <input type="checkbox" name="feedbackWanted" defaultChecked className="mt-1 h-4 w-4 accent-action" />
          <span>
            <span className="font-semibold text-ink">🙋 지금 피드백을 받고 싶어요</span>
            <span className="mt-0.5 block text-[14px] text-ink-48">켜두면 피드백 큐에 노출되고, 카드에 뱃지가 붙어요.</span>
          </span>
        </label>
        <Field label="콕 집어 물어보고 싶은 것" hint="피드백이 산만해지지 않게 한 가지만">
          <input name="pinnedQuestion" className="input" placeholder="예: 온보딩 첫 화면이 한눈에 이해되는지 봐주세요" maxLength={140} />
        </Field>
        <div className="rounded-md bg-parchment px-4 py-3 text-[14px] text-ink-80">
          제출하면 프로젝트가 갤러리에 공개됩니다. 언제든 수정할 수 있어요.
        </div>
      </section>

      {/* 내비게이션 */}
      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className={`btn-pearl ${step === 0 ? "invisible" : ""}`}
        >
          이전
        </button>
        {step < last ? (
          <button type="button" onClick={() => setStep((s) => Math.min(last, s + 1))} className="btn-primary">
            다음
          </button>
        ) : (
          <button type="submit" className="btn-primary">프로젝트 공개하기 🚀</button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="label mb-1">
        {label} {required && <span className="text-action">*</span>}
        {hint && <span className="ml-1 font-normal text-ink-48">— {hint}</span>}
      </label>
      {children}
    </div>
  );
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import {
  clearSessionCookie,
  getCurrentUser,
  loginOrSignup,
} from "./auth";
import { splitTags } from "./util";

// ---------- 인증 ----------

export async function loginAction(formData: FormData) {
  const nickname = String(formData.get("nickname") ?? "").trim();
  const next = String(formData.get("next") ?? "/");
  if (!nickname) redirect("/login?error=" + encodeURIComponent("닉네임을 입력해 주세요"));
  await loginOrSignup(nickname);
  redirect(next || "/");
}

export async function logoutAction() {
  clearSessionCookie();
  redirect("/");
}

// ---------- 프로젝트 등록 ----------

export async function createProjectAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/projects/new");

  const title = String(formData.get("title") ?? "").trim();
  const oneLiner = String(formData.get("oneLiner") ?? "").trim();
  const whyBuilt = String(formData.get("whyBuilt") ?? "").trim();
  const personaDetail = String(formData.get("personaDetail") ?? "").trim();

  if (!title || !oneLiner || !whyBuilt || !personaDetail) {
    redirect(
      "/projects/new?error=" +
        encodeURIComponent("필수 항목(제목·한줄소개·왜 만들었나·페르소나)을 채워 주세요"),
    );
  }

  // KPI: 폼에서 name[]/target[]/current[] 형태로 들어옴
  const kpiNames = formData.getAll("kpiName").map(String);
  const kpiTargets = formData.getAll("kpiTarget").map(String);
  const kpiCurrents = formData.getAll("kpiCurrent").map(String);
  const kpis = kpiNames
    .map((name, i) => ({
      name: name.trim(),
      target: (kpiTargets[i] ?? "").trim(),
      current: (kpiCurrents[i] ?? "").trim(),
    }))
    .filter((k) => k.name);

  const project = await prisma.project.create({
    data: {
      ownerId: user!.id,
      title,
      oneLiner,
      whatBuilt: String(formData.get("whatBuilt") ?? "").trim(),
      whyBuilt,
      personaTags: JSON.stringify(splitTags(String(formData.get("personaTags") ?? ""))),
      personaDetail,
      useSituation: String(formData.get("useSituation") ?? "").trim(),
      kpis: JSON.stringify(kpis),
      userFeedback: String(formData.get("userFeedback") ?? "").trim(),
      tools: JSON.stringify(splitTags(String(formData.get("tools") ?? ""))),
      category: String(formData.get("category") ?? "기타"),
      serviceUrl: String(formData.get("serviceUrl") ?? "").trim(),
      thumbnail: String(formData.get("thumbnail") ?? "").trim(),
      status: String(formData.get("status") ?? "wip"),
      feedbackWanted: formData.get("feedbackWanted") === "on",
      pinnedQuestion: String(formData.get("pinnedQuestion") ?? "").trim(),
    },
  });

  revalidatePath("/");
  revalidatePath("/queue");
  redirect(`/projects/${project.id}`);
}

// ---------- 피드백 (Give-to-Get 크레딧 루프) ----------

export async function submitFeedbackAction(formData: FormData) {
  const user = await getCurrentUser();
  const projectId = String(formData.get("projectId") ?? "");
  if (!user) redirect(`/login?next=/projects/${projectId}`);

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) redirect("/");

  const back = `/projects/${projectId}`;

  // 자기 프로젝트엔 피드백 불가
  if (project!.ownerId === user!.id) {
    redirect(back + "?error=" + encodeURIComponent("자신의 프로젝트에는 피드백을 남길 수 없어요"));
  }

  const firstImpression = String(formData.get("firstImpression") ?? "").trim();
  const empathy = String(formData.get("empathy") ?? "").trim();
  const suggestion = String(formData.get("suggestion") ?? "").trim();
  const cheer = String(formData.get("cheer") ?? "").trim();

  // 구조화 폼 최소 기준(어뷰징 방지): 핵심 3칸 + 일정 길이
  if (firstImpression.length + empathy.length + suggestion.length < 30) {
    redirect(
      back + "?error=" + encodeURIComponent("성의 있는 피드백을 위해 조금만 더 적어 주세요 (최소 30자)"),
    );
  }

  // 한 프로젝트당 1인 1피드백 → 크레딧 농사 방지
  const existing = await prisma.feedback.findFirst({
    where: { projectId, authorId: user!.id },
  });
  if (existing) {
    redirect(back + "?error=" + encodeURIComponent("이미 이 프로젝트에 피드백을 남기셨어요"));
  }

  await prisma.$transaction([
    prisma.feedback.create({
      data: { projectId, authorId: user!.id, firstImpression, empathy, suggestion, cheer },
    }),
    // 피드백 제공 → 크레딧 +1
    prisma.user.update({ where: { id: user!.id }, data: { credit: { increment: 1 } } }),
    prisma.creditLog.create({
      data: { userId: user!.id, delta: 1, reason: "give_feedback" },
    }),
  ]);

  revalidatePath(back);
  revalidatePath("/queue");
  redirect(back + "#feedbacks");
}

// 빌더가 받은 피드백에 "도움됐어요" → 피드백 작성자에게 크레딧 환원
export async function markHelpfulAction(formData: FormData) {
  const user = await getCurrentUser();
  const feedbackId = String(formData.get("feedbackId") ?? "");
  if (!user) redirect("/login");

  const fb = await prisma.feedback.findUnique({
    where: { id: feedbackId },
    include: { project: true },
  });
  if (!fb) redirect("/");
  // 프로젝트 주인만, 그리고 한 번만
  if (fb!.project.ownerId !== user!.id || fb!.markedHelpful) {
    redirect(`/projects/${fb!.projectId}#feedbacks`);
  }

  await prisma.$transaction([
    prisma.feedback.update({ where: { id: feedbackId }, data: { markedHelpful: true } }),
    prisma.user.update({ where: { id: fb!.authorId }, data: { credit: { increment: 1 } } }),
    prisma.creditLog.create({
      data: { userId: fb!.authorId, delta: 1, reason: "marked_helpful" },
    }),
  ]);

  revalidatePath(`/projects/${fb!.projectId}`);
  redirect(`/projects/${fb!.projectId}#feedbacks`);
}

// ---------- 피드백 큐 부스트 (크레딧 소모) ----------

export async function boostProjectAction(formData: FormData) {
  const user = await getCurrentUser();
  const projectId = String(formData.get("projectId") ?? "");
  if (!user) redirect("/login");

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project || project.ownerId !== user!.id) redirect("/queue");

  if (user!.credit < 1) {
    redirect(
      `/projects/${projectId}?error=` +
        encodeURIComponent("크레딧이 부족해요. 다른 프로젝트에 피드백을 남기고 크레딧을 모아보세요"),
    );
  }

  await prisma.$transaction([
    prisma.project.update({
      where: { id: projectId },
      data: { boostedAt: new Date(), feedbackWanted: true },
    }),
    prisma.user.update({ where: { id: user!.id }, data: { credit: { decrement: 1 } } }),
    prisma.creditLog.create({
      data: { userId: user!.id, delta: -1, reason: "boost_queue" },
    }),
  ]);

  revalidatePath("/queue");
  revalidatePath(`/projects/${projectId}`);
  redirect("/queue");
}

// ---------- 응원 리액션 ----------

export async function toggleCheerAction(formData: FormData) {
  const user = await getCurrentUser();
  const projectId = String(formData.get("projectId") ?? "");
  if (!user) redirect(`/login?next=/projects/${projectId}`);

  const existing = await prisma.reaction.findUnique({
    where: { projectId_userId_type: { projectId, userId: user!.id, type: "cheer" } },
  });
  if (existing) {
    await prisma.reaction.delete({ where: { id: existing.id } });
  } else {
    await prisma.reaction.create({ data: { projectId, userId: user!.id, type: "cheer" } });
  }
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/");
}

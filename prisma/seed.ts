import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 시드 시작 — 기존 데이터 초기화");
  await prisma.creditLog.deleteMany();
  await prisma.reaction.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const users = await Promise.all(
    [
      { nickname: "주말빌더_민지", bio: "마케터 출신 1인 메이커. 주말마다 작은 앱을 만들어요.", tools: ["Cursor", "Supabase", "Vercel"], credit: 5 },
      { nickname: "노코드_현우", bio: "노코드로 창업 준비 중. Bubble 러버.", tools: ["Bubble", "Framer"], credit: 4 },
      { nickname: "사이드_지영", bio: "직장 다니며 AI로 앱 만드는 개발자.", tools: ["Claude Code", "Next.js"], credit: 6 },
      { nickname: "디자이너_태호", bio: "디자인하다 코딩까지. v0로 프로토타이핑.", tools: ["v0", "Lovable"], credit: 3 },
    ].map((u) =>
      prisma.user.create({
        data: { nickname: u.nickname, bio: u.bio, tools: JSON.stringify(u.tools), credit: u.credit },
      }),
    ),
  );
  const [minji, hyunwoo, jiyoung, taeho] = users;

  const projectsData = [
    {
      owner: minji.id,
      title: "영수증 가계부",
      oneLiner: "영수증을 찍으면 자동으로 정리되는 입력 없는 가계부",
      whatBuilt: "카메라로 영수증을 찍으면 OCR로 항목·금액을 읽어 카테고리별로 자동 분류하고, 주간 리포트를 만들어 줍니다.",
      whyBuilt: "가계부 앱은 많지만 매번 직접 입력하는 게 귀찮아서 3일 만에 포기하게 됩니다. '입력이 필요 없는 가계부'가 있으면 작심삼일을 넘길 수 있다고 생각했어요.",
      personaTags: ["사회초년생", "작심삼일러", "20대 직장인"],
      personaDetail: "가계부를 쓰고 싶지만 매번 수기 입력에 지쳐 포기한 20~30대 직장인.",
      useSituation: "점심 먹고 카페에서 결제한 직후, 영수증을 버리기 전 30초 안에 찍어 기록.",
      kpis: [
        { name: "주간 활성 사용자(WAU)", target: "300명", current: "120명" },
        { name: "4주차 리텐션", target: "30%", current: "22%" },
      ],
      userFeedback: "'입력 안 해도 돼서 처음으로 한 달을 채웠다'는 반응이 가장 많았어요.",
      tools: ["Cursor", "Supabase", "Vercel"],
      category: "금융/가계부",
      serviceUrl: "https://example.com",
      status: "launched",
      feedbackWanted: true,
      pinnedQuestion: "온보딩 첫 화면에서 '입력 없는 가계부'라는 컨셉이 한눈에 이해되나요?",
    },
    {
      owner: hyunwoo.id,
      title: "동네 러닝 메이트",
      oneLiner: "같은 시간·같은 동네 러닝 메이트를 매칭해주는 서비스",
      whatBuilt: "위치와 선호 시간대를 입력하면 비슷한 페이스의 러너를 매칭하고, 약속을 잡을 수 있는 채팅을 제공합니다.",
      whyBuilt: "혼자 뛰면 작심삼일이 됩니다. 같이 뛸 사람이 있으면 꾸준해지는데, 주변에서 찾기가 어려웠어요.",
      personaTags: ["혼러족", "러닝 입문자"],
      personaDetail: "혼자 달리다 동기부여가 떨어진 2030 러닝 입문자.",
      useSituation: "퇴근 후 저녁, 오늘 같이 뛸 사람을 30분 전에 빠르게 찾을 때.",
      kpis: [{ name: "매칭 성사율", target: "50%", current: "31%" }],
      userFeedback: "매칭은 좋은데 '노쇼'가 있다는 피드백이 있었어요.",
      tools: ["Bubble", "Framer"],
      category: "헬스/운동",
      status: "wip",
      feedbackWanted: true,
      pinnedQuestion: "노쇼를 줄일 수 있는 장치로 뭐가 좋을까요?",
    },
    {
      owner: jiyoung.id,
      title: "회의록 AI 요약기",
      oneLiner: "녹음만 올리면 결정사항·할 일을 뽑아주는 회의 비서",
      whatBuilt: "회의 녹음을 업로드하면 화자를 구분해 요약하고, 결정사항과 액션아이템을 표로 정리해 노션에 보내줍니다.",
      whyBuilt: "회의 끝나고 회의록 정리하는 데 30분씩 쓰는 게 아까웠어요. 정리 자체를 자동화하고 싶었습니다.",
      personaTags: ["스타트업 PM", "팀 리드"],
      personaDetail: "회의가 많고 기록을 직접 남겨야 하는 소규모 팀의 PM.",
      useSituation: "회의가 끝난 직후, 다음 일정으로 넘어가기 전에 자동 정리.",
      kpis: [
        { name: "유료 전환율", target: "8%", current: "5%" },
        { name: "회의당 절약 시간", target: "25분", current: "20분" },
      ],
      userFeedback: "요약 정확도는 좋은데 한국어 화자 구분이 가끔 틀린다는 피드백.",
      tools: ["Claude Code", "Next.js"],
      category: "생산성",
      status: "launched",
      feedbackWanted: false,
      pinnedQuestion: "",
    },
    {
      owner: taeho.id,
      title: "감정 일기 위젯",
      oneLiner: "하루 한 번, 이모지 하나로 감정을 기록하는 홈 위젯",
      whatBuilt: "홈 화면 위젯에서 이모지 하나만 탭하면 그날의 감정이 기록되고, 한 달 단위로 감정 흐름을 색으로 보여줍니다.",
      whyBuilt: "감정 일기를 쓰고 싶지만 글쓰기는 부담스러웠어요. '탭 한 번'으로 줄이면 누구나 꾸준히 할 수 있을 것 같았습니다.",
      personaTags: ["기록 입문자", "번아웃 직장인"],
      personaDetail: "마음을 돌보고 싶지만 길게 쓰는 건 부담스러운 사람.",
      useSituation: "자기 전 침대에서, 홈 화면 위젯을 한 번 탭하며 하루를 마무리.",
      kpis: [{ name: "7일 연속 기록률", target: "40%", current: "—" }],
      userFeedback: "",
      tools: ["v0", "Lovable"],
      category: "헬스/운동",
      status: "idea",
      feedbackWanted: true,
      pinnedQuestion: "이모지만으로 감정을 기록하는 게 너무 단순하진 않을까요?",
    },
    {
      owner: minji.id,
      title: "중고책 1초 시세",
      oneLiner: "바코드만 찍으면 중고서점 시세를 한 번에 비교",
      whatBuilt: "책 바코드를 스캔하면 여러 중고서점의 매입가를 한 화면에 비교해 보여줍니다.",
      whyBuilt: "안 보는 책을 팔 때마다 서점마다 가격을 따로 확인하는 게 번거로웠어요.",
      personaTags: ["책 정리족", "자취생"],
      personaDetail: "이사·정리 때 책을 한꺼번에 처분하려는 사람.",
      useSituation: "책장을 정리하다 팔 책을 골라 바코드를 연속으로 스캔할 때.",
      kpis: [{ name: "스캔→판매 전환", target: "20%", current: "12%" }],
      userFeedback: "비교는 편한데 일부 서점 시세가 안 나온다는 피드백.",
      tools: ["Cursor", "Supabase"],
      category: "커머스",
      status: "wip",
      feedbackWanted: true,
      pinnedQuestion: "어떤 중고서점을 더 추가하면 좋을까요?",
    },
    {
      owner: jiyoung.id,
      title: "코드리뷰 봇 셀프호스팅",
      oneLiner: "내 레포에 붙이는 오픈소스 AI 코드리뷰 봇",
      whatBuilt: "PR이 열리면 변경분을 분석해 버그·개선점을 코멘트로 남기는 봇. 직접 호스팅할 수 있게 만들었습니다.",
      whyBuilt: "유료 코드리뷰 도구는 비싸고, 사내 코드를 외부로 보내기 부담스러운 팀이 많았어요.",
      personaTags: ["인디 개발자", "보안 민감 팀"],
      personaDetail: "코드를 외부 SaaS에 보내기 어려운 소규모 개발팀.",
      useSituation: "PR을 올린 직후 자동으로 1차 리뷰를 받고 싶을 때.",
      kpis: [{ name: "GitHub Star", target: "500", current: "210" }],
      userFeedback: "셀프호스팅 가이드가 더 친절하면 좋겠다는 의견.",
      tools: ["Claude Code", "Next.js"],
      category: "개발자도구",
      status: "launched",
      feedbackWanted: false,
      pinnedQuestion: "",
    },
  ];

  const created = [];
  for (const p of projectsData) {
    const proj = await prisma.project.create({
      data: {
        ownerId: p.owner,
        title: p.title,
        oneLiner: p.oneLiner,
        whatBuilt: p.whatBuilt,
        whyBuilt: p.whyBuilt,
        personaTags: JSON.stringify(p.personaTags),
        personaDetail: p.personaDetail,
        useSituation: p.useSituation,
        kpis: JSON.stringify(p.kpis),
        userFeedback: p.userFeedback,
        tools: JSON.stringify(p.tools),
        category: p.category,
        serviceUrl: p.serviceUrl ?? "",
        status: p.status,
        feedbackWanted: p.feedbackWanted,
        pinnedQuestion: p.pinnedQuestion,
      },
    });
    created.push(proj);
  }

  // 데모 피드백 (서로 교차)
  await prisma.feedback.create({
    data: {
      projectId: created[0].id,
      authorId: jiyoung.id,
      firstImpression: "한 줄 소개만 보고도 '입력 없는 가계부'라는 핵심이 바로 와닿았어요.",
      empathy: "작심삼일러 페르소나가 정확해요. 저도 그래서 가계부를 매번 포기했거든요.",
      suggestion: "온보딩에서 예시 영수증 한 장을 미리 넣어 '찍으면 이렇게 됩니다'를 보여주면 전환이 오를 것 같아요.",
      cheer: "이건 진짜 써보고 싶네요. 출시 응원합니다 🙌",
      markedHelpful: true,
    },
  });
  await prisma.feedback.create({
    data: {
      projectId: created[0].id,
      authorId: taeho.id,
      firstImpression: "썸네일과 컨셉이 깔끔해서 신뢰가 가요.",
      empathy: "문제 정의에 공감 100%.",
      suggestion: "카테고리 자동분류가 틀렸을 때 한 번에 수정하는 UX가 있으면 좋겠어요.",
      cheer: "",
    },
  });
  await prisma.feedback.create({
    data: {
      projectId: created[1].id,
      authorId: minji.id,
      firstImpression: "동네+시간 매칭이라는 포인트가 명확해요.",
      empathy: "혼러족 타깃 공감돼요.",
      suggestion: "노쇼 방지는 '약속 30분 전 상호 확인 + 누적 노쇼 뱃지'가 효과적일 것 같아요.",
      cheer: "같이 뛸 사람 찾기 어려웠는데 반가운 서비스네요!",
    },
  });

  // 데모 리액션(응원)
  const reactionPairs: [string, string][] = [
    [created[0].id, hyunwoo.id],
    [created[0].id, taeho.id],
    [created[0].id, jiyoung.id],
    [created[2].id, minji.id],
    [created[1].id, taeho.id],
    [created[5].id, minji.id],
  ];
  for (const [projectId, userId] of reactionPairs) {
    await prisma.reaction.create({ data: { projectId, userId, type: "cheer" } });
  }

  console.log(`✅ 시드 완료 — 사용자 ${users.length}명, 프로젝트 ${created.length}개`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

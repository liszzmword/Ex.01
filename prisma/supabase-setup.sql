-- ============================================================
-- 빌드로그 BuildLog — Supabase 초기 스키마 + 데모 데이터
-- Supabase 대시보드 → SQL Editor → New query → 전체 붙여넣기 → Run
-- ============================================================

-- 기존 테이블 정리(재실행 안전)
DROP TABLE IF EXISTS "CreditLog" CASCADE;
DROP TABLE IF EXISTS "Reaction" CASCADE;
DROP TABLE IF EXISTS "Feedback" CASCADE;
DROP TABLE IF EXISTS "Project" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "bio" TEXT NOT NULL DEFAULT '',
    "tools" TEXT NOT NULL DEFAULT '[]',
    "credit" INTEGER NOT NULL DEFAULT 3,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "oneLiner" TEXT NOT NULL,
    "whatBuilt" TEXT NOT NULL DEFAULT '',
    "whyBuilt" TEXT NOT NULL DEFAULT '',
    "personaTags" TEXT NOT NULL DEFAULT '[]',
    "personaDetail" TEXT NOT NULL DEFAULT '',
    "useSituation" TEXT NOT NULL DEFAULT '',
    "kpis" TEXT NOT NULL DEFAULT '[]',
    "userFeedback" TEXT NOT NULL DEFAULT '',
    "tools" TEXT NOT NULL DEFAULT '[]',
    "category" TEXT NOT NULL DEFAULT '기타',
    "serviceUrl" TEXT NOT NULL DEFAULT '',
    "thumbnail" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'wip',
    "feedbackWanted" BOOLEAN NOT NULL DEFAULT true,
    "pinnedQuestion" TEXT NOT NULL DEFAULT '',
    "boostedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "firstImpression" TEXT NOT NULL,
    "empathy" TEXT NOT NULL,
    "suggestion" TEXT NOT NULL,
    "cheer" TEXT NOT NULL DEFAULT '',
    "markedHelpful" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Reaction" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'cheer',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Reaction_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CreditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CreditLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_nickname_key" ON "User"("nickname");
CREATE UNIQUE INDEX "Reaction_projectId_userId_type_key" ON "Reaction"("projectId", "userId", "type");

ALTER TABLE "Project" ADD CONSTRAINT "Project_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CreditLog" ADD CONSTRAINT "CreditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============ 데모 데이터 ============

INSERT INTO "User" ("id","nickname","bio","tools","credit") VALUES ('u_minji', '주말빌더_민지', '마케터 출신 1인 메이커. 주말마다 작은 앱을 만들어요.', '["Cursor","Supabase","Vercel"]', 5);
INSERT INTO "User" ("id","nickname","bio","tools","credit") VALUES ('u_hyunwoo', '노코드_현우', '노코드로 창업 준비 중. Bubble 러버.', '["Bubble","Framer"]', 4);
INSERT INTO "User" ("id","nickname","bio","tools","credit") VALUES ('u_jiyoung', '사이드_지영', '직장 다니며 AI로 앱 만드는 개발자.', '["Claude Code","Next.js"]', 6);
INSERT INTO "User" ("id","nickname","bio","tools","credit") VALUES ('u_taeho', '디자이너_태호', '디자인하다 코딩까지. v0로 프로토타이핑.', '["v0","Lovable"]', 3);

INSERT INTO "Project" ("id","ownerId","title","oneLiner","whatBuilt","whyBuilt","personaTags","personaDetail","useSituation","kpis","userFeedback","tools","category","serviceUrl","status","feedbackWanted","pinnedQuestion","updatedAt") VALUES ('p1', 'u_minji', '영수증 가계부', '영수증을 찍으면 자동으로 정리되는 입력 없는 가계부', '카메라로 영수증을 찍으면 OCR로 항목·금액을 읽어 카테고리별로 자동 분류하고, 주간 리포트를 만들어 줍니다.', '가계부 앱은 많지만 매번 직접 입력하는 게 귀찮아서 3일 만에 포기하게 됩니다. ''입력이 필요 없는 가계부''가 있으면 작심삼일을 넘길 수 있다고 생각했어요.', '["사회초년생","작심삼일러","20대 직장인"]', '가계부를 쓰고 싶지만 매번 수기 입력에 지쳐 포기한 20~30대 직장인.', '점심 먹고 카페에서 결제한 직후, 영수증을 버리기 전 30초 안에 찍어 기록.', '[{"name":"주간 활성 사용자(WAU)","target":"300명","current":"120명"},{"name":"4주차 리텐션","target":"30%","current":"22%"}]', '''입력 안 해도 돼서 처음으로 한 달을 채웠다''는 반응이 가장 많았어요.', '["Cursor","Supabase","Vercel"]', '금융/가계부', 'https://example.com', 'launched', true, '온보딩 첫 화면에서 ''입력 없는 가계부''라는 컨셉이 한눈에 이해되나요?', NOW());
INSERT INTO "Project" ("id","ownerId","title","oneLiner","whatBuilt","whyBuilt","personaTags","personaDetail","useSituation","kpis","userFeedback","tools","category","serviceUrl","status","feedbackWanted","pinnedQuestion","updatedAt") VALUES ('p2', 'u_hyunwoo', '동네 러닝 메이트', '같은 시간·같은 동네 러닝 메이트를 매칭해주는 서비스', '위치와 선호 시간대를 입력하면 비슷한 페이스의 러너를 매칭하고, 약속을 잡을 수 있는 채팅을 제공합니다.', '혼자 뛰면 작심삼일이 됩니다. 같이 뛸 사람이 있으면 꾸준해지는데, 주변에서 찾기가 어려웠어요.', '["혼러족","러닝 입문자"]', '혼자 달리다 동기부여가 떨어진 2030 러닝 입문자.', '퇴근 후 저녁, 오늘 같이 뛸 사람을 30분 전에 빠르게 찾을 때.', '[{"name":"매칭 성사율","target":"50%","current":"31%"}]', '매칭은 좋은데 ''노쇼''가 있다는 피드백이 있었어요.', '["Bubble","Framer"]', '헬스/운동', '', 'wip', true, '노쇼를 줄일 수 있는 장치로 뭐가 좋을까요?', NOW());
INSERT INTO "Project" ("id","ownerId","title","oneLiner","whatBuilt","whyBuilt","personaTags","personaDetail","useSituation","kpis","userFeedback","tools","category","serviceUrl","status","feedbackWanted","pinnedQuestion","updatedAt") VALUES ('p3', 'u_jiyoung', '회의록 AI 요약기', '녹음만 올리면 결정사항·할 일을 뽑아주는 회의 비서', '회의 녹음을 업로드하면 화자를 구분해 요약하고, 결정사항과 액션아이템을 표로 정리해 노션에 보내줍니다.', '회의 끝나고 회의록 정리하는 데 30분씩 쓰는 게 아까웠어요. 정리 자체를 자동화하고 싶었습니다.', '["스타트업 PM","팀 리드"]', '회의가 많고 기록을 직접 남겨야 하는 소규모 팀의 PM.', '회의가 끝난 직후, 다음 일정으로 넘어가기 전에 자동 정리.', '[{"name":"유료 전환율","target":"8%","current":"5%"},{"name":"회의당 절약 시간","target":"25분","current":"20분"}]', '요약 정확도는 좋은데 한국어 화자 구분이 가끔 틀린다는 피드백.', '["Claude Code","Next.js"]', '생산성', '', 'launched', false, '', NOW());
INSERT INTO "Project" ("id","ownerId","title","oneLiner","whatBuilt","whyBuilt","personaTags","personaDetail","useSituation","kpis","userFeedback","tools","category","serviceUrl","status","feedbackWanted","pinnedQuestion","updatedAt") VALUES ('p4', 'u_taeho', '감정 일기 위젯', '하루 한 번, 이모지 하나로 감정을 기록하는 홈 위젯', '홈 화면 위젯에서 이모지 하나만 탭하면 그날의 감정이 기록되고, 한 달 단위로 감정 흐름을 색으로 보여줍니다.', '감정 일기를 쓰고 싶지만 글쓰기는 부담스러웠어요. ''탭 한 번''으로 줄이면 누구나 꾸준히 할 수 있을 것 같았습니다.', '["기록 입문자","번아웃 직장인"]', '마음을 돌보고 싶지만 길게 쓰는 건 부담스러운 사람.', '자기 전 침대에서, 홈 화면 위젯을 한 번 탭하며 하루를 마무리.', '[{"name":"7일 연속 기록률","target":"40%","current":"—"}]', '', '["v0","Lovable"]', '헬스/운동', '', 'idea', true, '이모지만으로 감정을 기록하는 게 너무 단순하진 않을까요?', NOW());
INSERT INTO "Project" ("id","ownerId","title","oneLiner","whatBuilt","whyBuilt","personaTags","personaDetail","useSituation","kpis","userFeedback","tools","category","serviceUrl","status","feedbackWanted","pinnedQuestion","updatedAt") VALUES ('p5', 'u_minji', '중고책 1초 시세', '바코드만 찍으면 중고서점 시세를 한 번에 비교', '책 바코드를 스캔하면 여러 중고서점의 매입가를 한 화면에 비교해 보여줍니다.', '안 보는 책을 팔 때마다 서점마다 가격을 따로 확인하는 게 번거로웠어요.', '["책 정리족","자취생"]', '이사·정리 때 책을 한꺼번에 처분하려는 사람.', '책장을 정리하다 팔 책을 골라 바코드를 연속으로 스캔할 때.', '[{"name":"스캔→판매 전환","target":"20%","current":"12%"}]', '비교는 편한데 일부 서점 시세가 안 나온다는 피드백.', '["Cursor","Supabase"]', '커머스', '', 'wip', true, '어떤 중고서점을 더 추가하면 좋을까요?', NOW());
INSERT INTO "Project" ("id","ownerId","title","oneLiner","whatBuilt","whyBuilt","personaTags","personaDetail","useSituation","kpis","userFeedback","tools","category","serviceUrl","status","feedbackWanted","pinnedQuestion","updatedAt") VALUES ('p6', 'u_jiyoung', '코드리뷰 봇 셀프호스팅', '내 레포에 붙이는 오픈소스 AI 코드리뷰 봇', 'PR이 열리면 변경분을 분석해 버그·개선점을 코멘트로 남기는 봇. 직접 호스팅할 수 있게 만들었습니다.', '유료 코드리뷰 도구는 비싸고, 사내 코드를 외부로 보내기 부담스러운 팀이 많았어요.', '["인디 개발자","보안 민감 팀"]', '코드를 외부 SaaS에 보내기 어려운 소규모 개발팀.', 'PR을 올린 직후 자동으로 1차 리뷰를 받고 싶을 때.', '[{"name":"GitHub Star","target":"500","current":"210"}]', '셀프호스팅 가이드가 더 친절하면 좋겠다는 의견.', '["Claude Code","Next.js"]', '개발자도구', '', 'launched', false, '', NOW());

INSERT INTO "Feedback" ("id","projectId","authorId","firstImpression","empathy","suggestion","cheer","markedHelpful") VALUES ('f1', 'p1', 'u_jiyoung', '한 줄 소개만 보고도 ''입력 없는 가계부''라는 핵심이 바로 와닿았어요.', '작심삼일러 페르소나가 정확해요. 저도 그래서 가계부를 매번 포기했거든요.', '온보딩에서 예시 영수증 한 장을 미리 넣어 ''찍으면 이렇게 됩니다''를 보여주면 전환이 오를 것 같아요.', '이건 진짜 써보고 싶네요. 출시 응원합니다 🙌', true);
INSERT INTO "Feedback" ("id","projectId","authorId","firstImpression","empathy","suggestion","cheer","markedHelpful") VALUES ('f2', 'p1', 'u_taeho', '썸네일과 컨셉이 깔끔해서 신뢰가 가요.', '문제 정의에 공감 100%.', '카테고리 자동분류가 틀렸을 때 한 번에 수정하는 UX가 있으면 좋겠어요.', '', false);
INSERT INTO "Feedback" ("id","projectId","authorId","firstImpression","empathy","suggestion","cheer","markedHelpful") VALUES ('f3', 'p2', 'u_minji', '동네+시간 매칭이라는 포인트가 명확해요.', '혼러족 타깃 공감돼요.', '노쇼 방지는 ''약속 30분 전 상호 확인 + 누적 노쇼 뱃지''가 효과적일 것 같아요.', '같이 뛸 사람 찾기 어려웠는데 반가운 서비스네요!', false);

INSERT INTO "Reaction" ("id","projectId","userId","type") VALUES ('r1', 'p1', 'u_hyunwoo', 'cheer');
INSERT INTO "Reaction" ("id","projectId","userId","type") VALUES ('r2', 'p1', 'u_taeho', 'cheer');
INSERT INTO "Reaction" ("id","projectId","userId","type") VALUES ('r3', 'p1', 'u_jiyoung', 'cheer');
INSERT INTO "Reaction" ("id","projectId","userId","type") VALUES ('r4', 'p3', 'u_minji', 'cheer');
INSERT INTO "Reaction" ("id","projectId","userId","type") VALUES ('r5', 'p2', 'u_taeho', 'cheer');
INSERT INTO "Reaction" ("id","projectId","userId","type") VALUES ('r6', 'p6', 'u_minji', 'cheer');

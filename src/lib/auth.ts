import { cookies } from "next/headers";
import { prisma } from "./db";

const COOKIE = "uid";

/**
 * MVP용 경량 인증.
 * 비밀번호 없이 닉네임만으로 가입/로그인하고 userId를 쿠키에 저장한다.
 * (프로덕션에서는 Supabase Auth/소셜 로그인으로 교체 권장 — 기획서 11절 참고)
 */
export async function getCurrentUser() {
  const uid = cookies().get(COOKIE)?.value;
  if (!uid) return null;
  const user = await prisma.user.findUnique({ where: { id: uid } });
  return user;
}

export function setSessionCookie(userId: string) {
  cookies().set(COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30일
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE);
}

/** 닉네임으로 로그인하거나 없으면 새로 만든다. */
export async function loginOrSignup(rawNickname: string) {
  const nickname = rawNickname.trim().slice(0, 20);
  if (!nickname) throw new Error("닉네임을 입력해 주세요.");

  let user = await prisma.user.findUnique({ where: { nickname } });
  if (!user) {
    user = await prisma.user.create({ data: { nickname } });
    await prisma.creditLog.create({
      data: { userId: user.id, delta: 3, reason: "signup" },
    });
  }
  setSessionCookie(user.id);
  return user;
}

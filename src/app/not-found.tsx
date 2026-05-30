import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid place-items-center gap-3 py-24 text-center">
      <p className="text-5xl">🧭</p>
      <h1 className="text-xl font-semibold text-ink">페이지를 찾을 수 없어요</h1>
      <p className="text-sm text-ink-48">주소가 바뀌었거나 삭제된 프로젝트일 수 있어요.</p>
      <Link href="/" className="btn-primary mt-2">갤러리로 돌아가기</Link>
    </div>
  );
}

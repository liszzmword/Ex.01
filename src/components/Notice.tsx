export function ErrorNotice({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-md border border-hairline bg-parchment px-4 py-3 text-[14px] text-ink-80">
      ⚠️ {message}
    </div>
  );
}

export function InfoNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md bg-parchment px-4 py-3 text-[14px] text-ink-80">
      {children}
    </div>
  );
}

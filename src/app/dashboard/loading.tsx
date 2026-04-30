export default function DashboardLoading() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8">
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-4">
        <div className="h-16 rounded-xl bg-zinc-200" />
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <div className="h-[420px] rounded-xl bg-zinc-200" />
          <div className="h-[420px] rounded-xl bg-zinc-200" />
        </div>
      </div>
    </main>
  );
}

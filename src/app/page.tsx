import Link from "next/link";

import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();

  return (
    <main className="min-h-screen bg-zinc-50">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="w-full rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-12">
          <p className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-emerald-700">
            Lab Session 8
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            Secure Full-Stack Todo List Application
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
            Manage your tasks with email/password login and a protected todo dashboard.
            Built with Next.js, Prisma, SQLite, and Auth.js.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {session?.user ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white transition hover:bg-emerald-700"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white transition hover:bg-emerald-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 font-medium text-zinc-800 transition hover:bg-zinc-100"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <h2 className="font-semibold text-zinc-900">Authentication</h2>
              <p className="mt-1 text-sm text-zinc-600">Credentials login and secure sessions.</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <h2 className="font-semibold text-zinc-900">Todo CRUD</h2>
              <p className="mt-1 text-sm text-zinc-600">Create, update, complete, and delete tasks.</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <h2 className="font-semibold text-zinc-900">Secure Access</h2>
              <p className="mt-1 text-sm text-zinc-600">Users can only access their own data.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

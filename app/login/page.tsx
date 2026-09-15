"use client";

import { signIn } from "next-auth/react";

const users = [
  {
    id: "dev-super-admin",
    name: "Infranoro Admin",
    role: "SUPER_ADMIN",
  },
  {
    id: "dev-cloud-admin",
    name: "Cloud Admin",
    role: "CLOUD_ADMIN",
  },
  {
    id: "dev-devops-engineer",
    name: "DevOps Engineer",
    role: "DEVOPS_ENGINEER",
  },
  {
    id: "dev-viewer",
    name: "Infranoro Viewer",
    role: "VIEWER",
  },
];

export default function LoginPage() {
  async function handleLogin(userId: string) {
    await signIn("credentials", {
      userId,
      redirectTo: "/",
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Infranoro
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Development login
          </p>
        </div>

        <div className="space-y-3">
          {users.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => handleLogin(user.id)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-4 text-left transition hover:border-slate-500 hover:bg-slate-700"
            >
              <div className="font-medium text-white">
                {user.name}
              </div>

              <div className="mt-1 text-xs text-slate-400">
                {user.role}
              </div>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Development authentication only
        </p>
      </div>
    </main>
  );
}

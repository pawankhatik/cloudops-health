"use client";

import { useState, type FormEvent } from "react";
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
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(userId: string) {
    setError("");
    setLoading(true);

    try {
      await signIn("credentials", {
        userId,
        redirectTo: "/",
      });
    } catch {
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  }

  async function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    await handleLogin(normalizedEmail);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Infranoro</h1>
          <p className="mt-2 text-sm text-slate-400">
            Development login
          </p>
        </div>

        <div className="space-y-3">
          {users.map((user) => (
            <button
              key={user.id}
              type="button"
              disabled={loading}
              onClick={() => handleLogin(user.id)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-4 text-left transition hover:border-slate-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div className="font-medium text-white">{user.name}</div>
              <div className="mt-1 text-xs text-slate-400">
                {user.role}
              </div>
            </button>
          ))}
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-700" />
          <span className="text-xs text-slate-500">OR</span>
          <div className="h-px flex-1 bg-slate-700" />
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-3">
          <label
            htmlFor="development-email"
            className="block text-sm font-medium text-slate-300"
          >
            Sign in as an existing organization user
          </label>

          <input
            id="development-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter the user's email"
            disabled={loading}
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-slate-500 focus:outline-none disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in with email"}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-400">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Development authentication only
        </p>
      </div>
    </main>
  );
}

import { auth } from "@/auth";

const metrics = [
  {
    label: "AWS Accounts",
    value: "0",
    description: "No accounts connected yet",
  },
  {
    label: "Resources",
    value: "0",
    description: "Waiting for AWS discovery",
  },
  {
    label: "Open Findings",
    value: "0",
    description: "No assessments completed",
  },
  {
    label: "Monthly Cost",
    value: "$0",
    description: "Cost data not connected",
  },
];

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <p className="text-sm font-medium text-slate-400">
          Cloud Operations
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
          Welcome back, {session?.user?.name}
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Monitor your AWS environment, security posture, reliability,
          and cloud costs from one place.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
          >
            <p className="text-sm font-medium text-slate-400">
              {metric.label}
            </p>

            <p className="mt-3 text-3xl font-bold text-white">
              {metric.value}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {metric.description}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Getting started
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Connect your first AWS account to begin discovering
            resources and evaluating your cloud environment.
          </p>

          <div className="mt-6">
            <a
              href="/aws-accounts"
              className="inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              Connect AWS account
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Platform status
          </h2>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">
                Application
              </span>

              <span className="text-sm font-medium text-emerald-400">
                Operational
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">
                Database
              </span>

              <span className="text-sm font-medium text-emerald-400">
                Connected
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">
                Authentication
              </span>

              <span className="text-sm font-medium text-emerald-400">
                Operational
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">
                AWS integration
              </span>

              <span className="text-sm font-medium text-amber-400">
                Not configured
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

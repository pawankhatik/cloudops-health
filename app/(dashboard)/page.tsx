import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getDashboardMetrics } from "@/services/dashboard/dashboard";

function severityStyles(severity: string) {
  switch (severity) {
    case "CRITICAL":
      return "bg-red-50 text-red-700 ring-1 ring-red-600/20";
    case "HIGH":
      return "bg-orange-50 text-orange-700 ring-1 ring-orange-600/20";
    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-600/10";
  }
}

function statusStyles(status: string) {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700";
    case "RUNNING":
      return "bg-blue-50 text-blue-700";
    case "FAILED":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center px-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2" />
        </svg>
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-800">
        {title}
      </p>

      <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requirePermission(PERMISSIONS.DASHBOARD_VIEW);

  const summary = await getDashboardMetrics(user.organizationId);

  const totalFindings =
    summary.criticalFindings +
    summary.highFindings;

  const connectedPercentage =
    summary.awsAccounts > 0
      ? Math.round(
          (summary.connectedAccounts / summary.awsAccounts) * 100,
        )
      : 0;

  const assessmentPercentage =
    summary.assessments > 0
      ? Math.round(
          (summary.completedAssessments / summary.assessments) * 100,
        )
      : 0;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Cloud Operations
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Operations Dashboard
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Monitor your AWS infrastructure, security posture, assessments,
            findings, and operational activity from one place.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs font-medium text-slate-400">
            Organization
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-800">
            Infranoro Organization
          </p>
        </div>
      </div>

      {/* Primary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="AWS Accounts"
          value={summary.awsAccounts}
          description={`${summary.connectedAccounts} connected`}
          accent="blue"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 19h16" />
              <path d="M5 19V9l7-5 7 5v10" />
              <path d="M9 19v-5h6v5" />
            </svg>
          }
        />

        <StatCard
          label="Cloud Resources"
          value={summary.resources}
          description="Discovered resources"
          accent="green"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 8.5 4.5 4.5 0 0 0 7 18Z" />
            </svg>
          }
        />

        <StatCard
          label="Open Findings"
          value={summary.openFindings}
          description={`${summary.criticalFindings} critical`}
          accent={summary.criticalFindings > 0 ? "red" : "green"}
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 3 21 19H3L12 3Z" />
              <path d="M12 9v4" />
              <path d="M12 16h.01" />
            </svg>
          }
        />

        <StatCard
          label="Assessments"
          value={summary.assessments}
          description={`${summary.completedAssessments} completed`}
          accent="slate"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
              <path d="m8 9 2 2 5-5" />
              <path d="M8 16h8" />
            </svg>
          }
        />
      </div>

      {/* Infrastructure + Security */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* AWS Infrastructure */}
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  AWS Infrastructure
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Connected account and resource visibility.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M4 19h16" />
                  <path d="M5 19V9l7-5 7 5v10" />
                </svg>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-4xl font-bold tracking-tight text-slate-950">
                  {connectedPercentage}%
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Accounts connected
                </p>
              </div>

              <p className="text-sm font-semibold text-slate-700">
                {summary.connectedAccounts} / {summary.awsAccounts}
              </p>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{
                  width: `${Math.min(connectedPercentage, 100)}%`,
                }}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  AWS Accounts
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {summary.awsAccounts}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">
                  Resources
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {summary.resources}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Security Posture */}
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Security Posture
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Current open findings by severity.
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z" />
                  <path d="M12 9v4" />
                  <path d="M12 16h.01" />
                </svg>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-4xl font-bold tracking-tight text-slate-950">
                  {summary.openFindings}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Open findings
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {totalFindings} tracked
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {[
                {
                  label: "Critical",
                  value: summary.criticalFindings,
                  severity: "CRITICAL",
                },
                {
                  label: "High",
                  value: summary.highFindings,
                  severity: "HIGH",
                },
              ].map((item) => (
                <div
                  key={item.severity}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        item.severity === "CRITICAL"
                          ? "bg-red-500"
                          : "bg-orange-500"
                      }`}
                    />

                    <span className="text-sm text-slate-600">
                      {item.label}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${severityStyles(
                      item.severity,
                    )}`}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Assessments + Cost */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Assessment Activity
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Security and compliance assessment progress.
                </p>
              </div>

              <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {summary.completedAssessments} completed
              </div>
            </div>
          </div>

          {summary.assessments === 0 ? (
            <EmptyState
              title="No assessments yet"
              description="Assessment activity will appear here once security controls are evaluated."
            />
          ) : (
            <div className="p-6">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-4xl font-bold tracking-tight text-slate-950">
                    {assessmentPercentage}%
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Assessment completion
                  </p>
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  {summary.completedAssessments} / {summary.assessments}
                </p>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${Math.min(assessmentPercentage, 100)}%`,
                  }}
                />
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Total
                  </p>

                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {summary.assessments}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                  <p className="text-xs font-medium text-emerald-700">
                    Completed
                  </p>

                  <p className="mt-1 text-xl font-bold text-emerald-800">
                    {summary.completedAssessments}
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                  <p className="text-xs font-medium text-blue-700">
                    Progress
                  </p>

                  <p className="mt-1 text-xl font-bold text-blue-800">
                    {assessmentPercentage}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Cost */}
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="font-semibold text-slate-900">
              Cost Visibility
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Current cost data available to Infranoro.
            </p>
          </div>

          <div className="p-6">
            <div className="flex h-24 items-center justify-center rounded-xl bg-slate-50">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900">
                  {summary.costRecords}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Cost records
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-500">
                Cost integration
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  summary.costRecords > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {summary.costRecords > 0 ? "Available" : "Pending"}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Platform Status */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M4 12h4l2-7 4 14 2-7h4" />
              </svg>
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Platform Status
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Current Infranoro platform data availability.
              </p>
            </div>
          </div>
        </div>

        <div className="grid divide-y divide-slate-100 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {[
            {
              label: "AWS Connectivity",
              status:
                summary.connectedAccounts > 0
                  ? "Connected"
                  : "Pending",
              style:
                summary.connectedAccounts > 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700",
            },
            {
              label: "Resource Discovery",
              status:
                summary.resources > 0
                  ? "Active"
                  : "Pending",
              style:
                summary.resources > 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700",
            },
            {
              label: "Security Findings",
              status:
                summary.openFindings > 0
                  ? "Attention"
                  : "Healthy",
              style:
                summary.openFindings > 0
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-700",
            },
            {
              label: "Cost Data",
              status:
                summary.costRecords > 0
                  ? "Available"
                  : "Pending",
              style:
                summary.costRecords > 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 px-6 py-5"
            >
              <p className="text-sm font-medium text-slate-700">
                {item.label}
              </p>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.style}`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

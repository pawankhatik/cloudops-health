import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAssessments } from "@/services/assessments/assessments";

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusStyles(status: string) {
  switch (status.toUpperCase()) {
    case "COMPLETED":
    case "PASSED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";

    case "RUNNING":
    case "IN_PROGRESS":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20";

    case "QUEUED":
    case "PENDING":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";

    case "FAILED":
    case "ERROR":
      return "bg-red-50 text-red-700 ring-1 ring-red-600/20";

    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-600/10";
  }
}

function typeStyles(type: string) {
  const normalized = type.toUpperCase();

  if (
    normalized.includes("SECURITY") ||
    normalized.includes("COMPLIANCE")
  ) {
    return "bg-purple-50 text-purple-700";
  }

  if (normalized.includes("RELIABILITY")) {
    return "bg-blue-50 text-blue-700";
  }

  if (normalized.includes("COST")) {
    return "bg-emerald-50 text-emerald-700";
  }

  return "bg-slate-100 text-slate-600";
}

function scoreStyles(score: number | null) {
  if (score === null) {
    return "text-slate-400";
  }

  if (score >= 90) {
    return "text-emerald-600";
  }

  if (score >= 70) {
    return "text-amber-600";
  }

  return "text-red-600";
}

function AssessmentIcon() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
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
    </div>
  );
}

export default async function AssessmentsPage() {
  const user = await requirePermission(
    PERMISSIONS.ASSESSMENT_VIEW,
  );

  const assessments = await listAssessments(
    user.organizationId,
  );

  const completedCount = assessments.filter(
    (assessment) =>
      assessment.status.toUpperCase() === "COMPLETED",
  ).length;

  const runningCount = assessments.filter((assessment) => {
    const status = assessment.status.toUpperCase();

    return (
      status === "RUNNING" ||
      status === "IN_PROGRESS"
    );
  }).length;

  const pendingCount = assessments.filter((assessment) => {
    const status = assessment.status.toUpperCase();

    return (
      status === "QUEUED" ||
      status === "PENDING"
    );
  }).length;

  const scoredAssessments = assessments.filter(
    (assessment) => assessment.score !== null,
  );

  const averageScore =
    scoredAssessments.length > 0
      ? Math.round(
          scoredAssessments.reduce(
            (total, assessment) =>
              total + (assessment.score ?? 0),
            0,
          ) / scoredAssessments.length,
        )
      : null;

  return (
    <main className="space-y-8">
      {/* Page Header */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Security & Compliance
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Assessments
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review security, reliability, compliance, and operational
          assessments across your connected AWS accounts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Assessments
              </p>

              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {assessments.length}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Assessment history
              </p>
            </div>

            <AssessmentIcon />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Completed
              </p>

              <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
                {completedCount}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Successfully completed
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="8" />
                <path d="m8.5 12 2.2 2.2 4.8-5" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                In Progress
              </p>

              <p className="mt-2 text-3xl font-bold tracking-tight text-blue-600">
                {runningCount}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Currently running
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
                <circle cx="12" cy="12" r="8" />
                <path d="M12 8v4l2.5 2" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Average Score
              </p>

              <p
                className={`mt-2 text-3xl font-bold tracking-tight ${scoreStyles(
                  averageScore,
                )}`}
              >
                {averageScore === null
                  ? "—"
                  : `${averageScore}%`}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Across scored assessments
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M4 19V5" />
                <path d="M4 19h16" />
                <path d="m7 15 4-4 3 2 5-6" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Assessment History */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Assessment History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Security and operational assessment activity.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                {pendingCount} pending
              </span>
            )}

            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              {assessments.length}{" "}
              {assessments.length === 1
                ? "assessment"
                : "assessments"}
            </span>
          </div>
        </div>

        {assessments.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                <path d="M8 9h8M8 13h8M8 17h5" />
              </svg>
            </div>

            <h2 className="mt-4 text-sm font-semibold text-slate-900">
              No assessments yet
            </h2>

            <p className="mt-2 max-w-lg text-xs leading-5 text-slate-500">
              Assessments will appear here when security,
              reliability, or compliance checks are created for
              your AWS accounts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Assessment
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Account
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Type
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Score
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {assessments.map((assessment) => (
                  <tr
                    key={assessment.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <AssessmentIcon />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {assessment.name}
                          </p>

                          <p className="mt-1 max-w-[260px] truncate font-mono text-[11px] text-slate-400">
                            {assessment.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <p className="text-sm font-semibold text-slate-800">
                        {assessment.accountName}
                      </p>

                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {assessment.accountId}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${typeStyles(
                          assessment.type,
                        )}`}
                      >
                        {assessment.type}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles(
                          assessment.status,
                        )}`}
                      >
                        {assessment.status}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`text-sm font-bold ${scoreStyles(
                          assessment.score,
                        )}`}
                      >
                        {assessment.score === null
                          ? "—"
                          : `${assessment.score}%`}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                      {formatDate(assessment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

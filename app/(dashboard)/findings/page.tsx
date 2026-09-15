import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listFindings } from "@/services/findings/findings";

function severityClass(severity: string) {
  switch (severity) {
    case "CRITICAL":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";
    case "HIGH":
      return "bg-orange-50 text-orange-700 ring-1 ring-orange-200";
    case "MEDIUM":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    case "LOW":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
    default:
      return "bg-slate-50 text-slate-700 ring-1 ring-slate-200";
  }
}

function statusClass(status: string) {
  switch (status) {
    case "OPEN":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";
    case "IN_PROGRESS":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    case "RESOLVED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    case "ACCEPTED":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
    default:
      return "bg-slate-50 text-slate-700 ring-1 ring-slate-200";
  }
}

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function severityRank(severity: string) {
  switch (severity) {
    case "CRITICAL":
      return 4;
    case "HIGH":
      return 3;
    case "MEDIUM":
      return 2;
    case "LOW":
      return 1;
    default:
      return 0;
  }
}

function FindingIcon() {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3 21 19H3L12 3Z" />
      <path d="M12 9v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function CriticalIcon() {
  return (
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
  );
}

function OpenIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 2.5" />
    </svg>
  );
}

function ResolvedIcon() {
  return (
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
  );
}

export default async function FindingsPage() {
  const user = await requirePermission(PERMISSIONS.FINDING_VIEW);

  const findings = await listFindings(user.organizationId);

  const sortedFindings = [...findings].sort(
    (a, b) => severityRank(b.severity) - severityRank(a.severity),
  );

  const criticalCount = findings.filter(
    (finding) => finding.severity === "CRITICAL",
  ).length;

  const highCount = findings.filter(
    (finding) => finding.severity === "HIGH",
  ).length;

  const openCount = findings.filter(
    (finding) => finding.status === "OPEN",
  ).length;

  const resolvedCount = findings.filter(
    (finding) => finding.status === "RESOLVED",
  ).length;

  return (
    <main className="space-y-7">
      <section>
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100">
                <FindingIcon />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-600">
                  Security & Compliance
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                  Findings
                </h1>
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-6 text-slate-500">
              Track security, reliability, and compliance issues identified
              across your connected AWS accounts.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Findings
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {findings.length}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Critical
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {criticalCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Highest-priority findings
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <CriticalIcon />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                High Severity
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {highCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Significant security concerns
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <CriticalIcon />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Open
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {openCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Requiring attention
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <OpenIcon />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Resolved
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {resolvedCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Successfully addressed
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ResolvedIcon />
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Finding Inventory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {findings.length === 0
                ? "No findings have been recorded yet."
                : `${findings.length} finding${
                    findings.length === 1 ? "" : "s"
                  } across your organization.`}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Sorted by severity
          </div>
        </div>

        {findings.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FindingIcon />
            </div>

            <h3 className="mt-5 text-base font-semibold text-slate-900">
              No findings yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Findings will appear here when assessments identify security,
              reliability, or compliance issues in your AWS environment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-left">
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Finding
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Account
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Severity
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Resource
                  </th>
                  <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Last Detected
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {sortedFindings.map((finding) => (
                  <tr
                    key={finding.id}
                    className="group transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-5 align-top">
                      <div className="max-w-md">
                        <p className="font-semibold text-slate-900">
                          {finding.title}
                        </p>

                        {finding.description ? (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
                            {finding.description}
                          </p>
                        ) : null}

                        {finding.controlName ? (
                          <div className="mt-2 inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                            Control: {finding.controlName}
                          </div>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-6 py-5 align-top">
                      <p className="font-medium text-slate-900">
                        {finding.accountName}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        {finding.accountId}
                      </p>
                    </td>

                    <td className="px-6 py-5 align-top">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${severityClass(
                          finding.severity,
                        )}`}
                      >
                        {finding.severity}
                      </span>
                    </td>

                    <td className="px-6 py-5 align-top">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(
                          finding.status,
                        )}`}
                      >
                        {formatStatus(finding.status)}
                      </span>
                    </td>

                    <td className="px-6 py-5 align-top">
                      <div className="max-w-xs">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {finding.resourceName ??
                            finding.resourceId ??
                            "—"}
                        </p>

                        {finding.resourceName &&
                        finding.resourceId ? (
                          <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                            {finding.resourceId}
                          </p>
                        ) : null}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 align-top text-sm text-slate-600">
                      {formatDate(finding.lastDetectedAt)}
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

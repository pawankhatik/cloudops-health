import { StartScanForm } from "@/components/aws/start-scan-form";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsAccounts } from "@/services/aws/accounts";
import { listAwsScans } from "@/services/aws/scans";

function statusStyles(status: string) {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";

    case "RUNNING":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20";

    case "QUEUED":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";

    case "FAILED":
      return "bg-red-50 text-red-700 ring-1 ring-red-600/20";

    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-600/10";
  }
}

function formatDate(value: Date | string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function ScansPage() {
  const user = await requirePermission(PERMISSIONS.RESOURCE_VIEW);

  const [accounts, scans] = await Promise.all([
    listAwsAccounts(user.organizationId),
    listAwsScans(user.organizationId),
  ]);

  const totalScans = scans.length;
  const queuedScans = scans.filter(
    (scan) => scan.status === "QUEUED",
  ).length;
  const runningScans = scans.filter(
    (scan) => scan.status === "RUNNING",
  ).length;
  const completedScans = scans.filter(
    (scan) => scan.status === "COMPLETED",
  ).length;
  const failedScans = scans.filter(
    (scan) => scan.status === "FAILED",
  ).length;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            AWS Operations
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            AWS Scans
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Discover AWS resources and continuously evaluate the infrastructure
            connected to your Infranoro organization.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 7V5a1 1 0 0 1 1-1h2" />
              <path d="M17 4h2a1 1 0 0 1 1 1v2" />
              <path d="M20 17v2a1 1 0 0 1-1 1h-2" />
              <path d="M7 20H5a1 1 0 0 1-1-1v-2" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400">
              Scan engine
            </p>
            <p className="text-sm font-semibold text-slate-800">
              Resource Discovery
            </p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Scans"
          value={totalScans}
          description="All recorded scans"
          accent="blue"
          icon={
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
          }
        />

        <StatCard
          label="Queued"
          value={queuedScans}
          description="Waiting to run"
          accent="amber"
          icon={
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
          }
        />

        <StatCard
          label="Running"
          value={runningScans}
          description="Currently executing"
          accent="blue"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 4v4" />
              <path d="M12 16v4" />
              <path d="m4.9 4.9 2.8 2.8" />
              <path d="m16.3 16.3 2.8 2.8" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          }
        />

        <StatCard
          label="Completed"
          value={completedScans}
          description="Successful scans"
          accent="green"
          icon={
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
          }
        />

        <StatCard
          label="Failed"
          value={failedScans}
          description="Requires attention"
          accent="red"
          icon={
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 4 20 19H4L12 4Z" />
              <path d="M12 9v4" />
              <path d="M12 16h.01" />
            </svg>
          }
        />
      </div>

      {/* Scan workspace */}
      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M4 7V5a1 1 0 0 1 1-1h2" />
                  <path d="M17 4h2a1 1 0 0 1 1 1v2" />
                  <path d="M20 17v2a1 1 0 0 1-1 1h-2" />
                  <path d="M7 20H5a1 1 0 0 1-1-1v-2" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Start a scan
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Select an AWS account and start resource discovery.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <StartScanForm accounts={accounts} />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Scan history
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Recent AWS discovery activity across your organization.
              </p>
            </div>

            <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              {totalScans} {totalScans === 1 ? "scan" : "scans"}
            </div>
          </div>

          {scans.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l2.5 2" />
                </svg>
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-900">
                No scans yet
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
                Start your first AWS resource discovery scan to populate this
                history.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      AWS Account
                    </th>
                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Type
                    </th>
                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Status
                    </th>
                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Resources
                    </th>
                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Started
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {scans.map((scan) => (
                    <tr
                      key={scan.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {scan.accountName}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                            {scan.accountId}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          {scan.scanType}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles(
                            scan.status,
                          )}`}
                        >
                          {scan.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-slate-700">
                          {scan.resourcesDiscovered ?? 0}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatDate(scan.startedAt ?? scan.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

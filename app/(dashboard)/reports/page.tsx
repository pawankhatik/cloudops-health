import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getReportSummary } from "@/services/reports/reports";

export default async function ReportsPage() {
  const user = await requirePermission(
    PERMISSIONS.REPORT_VIEW,
  );

  const summary = await getReportSummary(
    user.organizationId,
  );

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Reports
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Infranoro operational summary across AWS accounts,
          assessments, findings, and cost data.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            AWS Accounts
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.awsAccounts}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {summary.connectedAccounts} connected
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Assessments
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.assessments}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {summary.completedAssessments} completed
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Findings
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.findings}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {summary.openFindings} open
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Critical Findings
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.criticalFindings}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            High Findings
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.highFindings}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Cost Records
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {summary.costRecords}
          </p>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Report Overview
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-gray-900">
              AWS Environment
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {summary.awsAccounts} AWS account
              {summary.awsAccounts === 1 ? "" : "s"} registered,
              with {summary.connectedAccounts} currently connected.
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-900">
              Security Posture
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {summary.findings} total finding
              {summary.findings === 1 ? "" : "s"}, including{" "}
              {summary.criticalFindings} critical and{" "}
              {summary.highFindings} high-severity finding
              {summary.highFindings === 1 ? "" : "s"}.
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-900">
              Assessment Coverage
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {summary.assessments} assessment
              {summary.assessments === 1 ? "" : "s"} created,
              with {summary.completedAssessments} completed.
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-900">
              Cost Data
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {summary.costRecords} cost record
              {summary.costRecords === 1 ? "" : "s"} available
              for reporting.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

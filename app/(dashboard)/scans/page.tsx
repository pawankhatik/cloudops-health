import { StartScanForm } from "@/components/aws/start-scan-form";
import { ScanHistory } from "@/components/aws/scan-history";
import { requirePermission } from "@/lib/auth/authorization";
import { hasPermission, PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsAccounts } from "@/services/aws/accounts";
import { listAwsScans } from "@/services/aws/scans";

type ScansPageProps = {
  searchParams: Promise<{
    account?: string;
  }>;
};

export default async function ScansPage({
  searchParams,
}: ScansPageProps) {
  // Allow users who can view assessments to see scan history.
  const user = await requirePermission(
    PERMISSIONS.ASSESSMENT_VIEW,
  );

  // Only users with assessment:run can start a scan.
  const canRunScans = hasPermission(
    user.role,
    PERMISSIONS.ASSESSMENT_RUN,
  );

  const params = await searchParams;
  const accountId = params.account?.trim() || undefined;

  const [accounts, scans] = await Promise.all([
    listAwsAccounts(user.organizationId),
    listAwsScans(user.organizationId, accountId),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-600">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          <span>Infrastructure Discovery</span>

          {accountId && (
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold tracking-normal text-blue-700">
              Account Scoped
            </span>
          )}
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          AWS Scans
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {accountId
            ? "Discover and review infrastructure scans for this AWS account."
            : "Discover AWS infrastructure and maintain an up-to-date resource inventory."}
        </p>
      </div>

      {canRunScans && (
        <section>
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Start AWS Scan
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {accountId
                ? "Start an infrastructure discovery scan for this AWS account."
                : "Select an AWS account and start an infrastructure discovery scan."}
            </p>
          </div>

          <StartScanForm
            accounts={accounts}
            initialAccountId={accountId}
          />
        </section>
      )}

      {!canRunScans && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          You have read-only access to AWS scan history. Starting new scans requires additional permission.
        </p>
      )}

      <section>
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Scan History
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {accountId
              ? "Review previous and currently running scans for this AWS account."
              : "Review previous and currently running infrastructure scans."}
          </p>
        </div>

        <ScanHistory
          initialScans={scans}
          accountId={accountId}
        />
      </section>
    </div>
  );
}

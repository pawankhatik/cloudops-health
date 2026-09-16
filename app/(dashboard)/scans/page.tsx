import { StartScanForm } from "@/components/aws/start-scan-form";
import { ScanHistory } from "@/components/aws/scan-history";
import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsAccounts } from "@/services/aws/accounts";
import { listAwsScans } from "@/services/aws/scans";

export default async function ScansPage() {
  const user = await requirePermission(
    PERMISSIONS.ASSESSMENT_RUN,
  );

  const [accounts, scans] = await Promise.all([
    listAwsAccounts(user.organizationId),
    listAwsScans(user.organizationId),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-600">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          Infrastructure Discovery
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          AWS Scans
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Discover AWS infrastructure and maintain an up-to-date
          resource inventory.
        </p>
      </div>

      {/* Section 1 — Start Scan */}
      <section>
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Start AWS Scan
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Select an AWS account and start an infrastructure
            discovery scan.
          </p>
        </div>

        <StartScanForm accounts={accounts} />
      </section>

      {/* Section 2 — Scan History */}
      <section>
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Scan History
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Review previous and currently running infrastructure
            scans.
          </p>
        </div>

        <ScanHistory initialScans={scans} />
      </section>
    </div>
  );
}


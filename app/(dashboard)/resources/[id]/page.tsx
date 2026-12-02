
import Link from "next/link";
import { notFound } from "next/navigation";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { sql } from "@/lib/db";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

type ResourceDetails = {
  id: string;
  accountId: string;
  accountName: string;
  environment: string;
  region: string;
  service: string;
  resourceType: string;
  resourceId: string;
  resourceArn: string | null;
  resourceName: string | null;
  metadata: Record<string, unknown> | null;
  scanId: string | null;
  scanType: string | null;
  scanStatus: string | null;
  scanStartedAt: string | null;
  scanCompletedAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
};

type ResourceScanHistory = {
  id: string;
  scanId: string;
  scanType: string;
  scanStatus: string;
  scanStartedAt: string | null;
  scanCompletedAt: string | null;
  resourceName: string | null;
  resourceArn: string | null;
  metadata: Record<string, unknown> | null;
  discoveredAt: string;
};

type ResourcePageProps = {
  params: Promise<{ id: string }>;
};

type SnapshotChange = {
  field: string;
  previousValue: unknown;
  currentValue: unknown;
};

function formatDate(value: string | null): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString();
}

function statusClassName(status: string): string {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700";
    case "FAILED":
      return "bg-red-50 text-red-700";
    case "RUNNING":
      return "bg-blue-50 text-blue-700";
    case "QUEUED":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? String(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();

  return `{${keys
    .map(
      (key) =>
        `${JSON.stringify(key)}:${stableStringify(record[key])}`,
    )
    .join(",")}}`;
}

function displayValue(value: unknown): string {
  if (value === undefined) {
    return "(not present)";
  }

  if (value === null) {
    return "null";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

function collectMetadataChanges(
  previous: unknown,
  current: unknown,
  prefix = "Metadata",
): SnapshotChange[] {
  if (
    stableStringify(previous) === stableStringify(current)
  ) {
    return [];
  }

  const previousIsObject =
    previous !== null &&
    typeof previous === "object" &&
    !Array.isArray(previous);

  const currentIsObject =
    current !== null &&
    typeof current === "object" &&
    !Array.isArray(current);

  if (previousIsObject && currentIsObject) {
    const previousRecord = previous as Record<string, unknown>;
    const currentRecord = current as Record<string, unknown>;

    const keys = Array.from(
      new Set([
        ...Object.keys(previousRecord),
        ...Object.keys(currentRecord),
      ]),
    ).sort();

    return keys.flatMap((key) =>
      collectMetadataChanges(
        previousRecord[key],
        currentRecord[key],
        `${prefix}.${key}`,
      ),
    );
  }

  return [
    {
      field: prefix,
      previousValue: previous,
      currentValue: current,
    },
  ];
}

function compareSnapshots(
  previous: ResourceScanHistory,
  current: ResourceScanHistory,
): SnapshotChange[] {
  const changes: SnapshotChange[] = [];

  if (previous.resourceName !== current.resourceName) {
    changes.push({
      field: "Resource Name",
      previousValue: previous.resourceName,
      currentValue: current.resourceName,
    });
  }

  if (previous.resourceArn !== current.resourceArn) {
    changes.push({
      field: "Resource ARN",
      previousValue: previous.resourceArn,
      currentValue: current.resourceArn,
    });
  }

  changes.push(
    ...collectMetadataChanges(
      previous.metadata ?? {},
      current.metadata ?? {},
    ),
  );

  return changes;
}

export default async function ResourceDetailsPage({
  params,
}: ResourcePageProps) {
  const user = await requirePermission(PERMISSIONS.RESOURCE_VIEW);
  const { id } = await params;

  const resources = await sql<ResourceDetails[]>`
    SELECT
      r.id,
      a.account_id AS "accountId",
      a.name AS "accountName",
      a.environment,
      r.region,
      r.service,
      r.resource_type AS "resourceType",
      r.resource_id AS "resourceId",
      r.resource_arn AS "resourceArn",
      r.resource_name AS "resourceName",
      r.metadata,
      r.scan_id AS "scanId",
      s.scan_type AS "scanType",
      s.status AS "scanStatus",
      s.started_at AS "scanStartedAt",
      s.completed_at AS "scanCompletedAt",
      r.last_seen_at AS "lastSeenAt",
      r.created_at AS "createdAt"
    FROM aws_resources r
    INNER JOIN aws_accounts a
      ON a.id = r.aws_account_id
    LEFT JOIN aws_scans s
      ON s.id = r.scan_id
      AND s.aws_account_id = r.aws_account_id
    WHERE r.id = ${id}
      AND a.organization_id = ${user.organizationId}
    LIMIT 1
  `;

  const resource = resources[0];

  if (!resource) {
    notFound();
  }

  const scanHistory = await sql<ResourceScanHistory[]>`
    SELECT
      h.id,
      h.scan_id AS "scanId",
      s.scan_type AS "scanType",
      s.status AS "scanStatus",
      s.started_at AS "scanStartedAt",
      s.completed_at AS "scanCompletedAt",
      h.resource_name AS "resourceName",
      h.resource_arn AS "resourceArn",
      h.metadata,
      h.discovered_at AS "discoveredAt"
    FROM aws_resource_scan_history h
    INNER JOIN aws_resources r
      ON r.id = h.aws_resource_id
    INNER JOIN aws_accounts a
      ON a.id = r.aws_account_id
    INNER JOIN aws_scans s
      ON s.id = h.scan_id
      AND s.aws_account_id = r.aws_account_id
    WHERE h.aws_resource_id = ${resource.id}
      AND a.organization_id = ${user.organizationId}
    ORDER BY h.discovered_at DESC, h.id DESC
  `;

  // Compare snapshots from oldest to newest, then display newest changes first.
  const chronologicalHistory = [...scanHistory].reverse();

  const comparisons = chronologicalHistory.map((entry, index) => {
    const previous = chronologicalHistory[index - 1];

    return {
      entry,
      previous: previous ?? null,
      changes: previous ? compareSnapshots(previous, entry) : [],
    };
  });

  const latestComparison = comparisons.at(-1) ?? null;
  const metadataEntries = resource.metadata
    ? Object.entries(resource.metadata)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/resources"
          className="text-sm text-slate-500 transition hover:text-slate-900"
        >
          ← Cloud Resources
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {resource.service}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {resource.resourceType}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {resource.resourceName ?? resource.resourceId}
            </h1>

            <p className="mt-1 break-all font-mono text-sm text-slate-500">
              {resource.resourceId}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Last Seen
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {formatDate(resource.lastSeenAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">AWS Account</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {resource.accountName}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">
            {resource.accountId}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Environment</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {resource.environment}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Region</p>
          <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
            {resource.region}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Resource Type</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {resource.resourceType}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Discovery Information
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Scan provenance for this AWS resource.
        </p>

        {resource.scanId ? (
          <dl className="mt-5 space-y-4">
            <div className="flex flex-col gap-1 border-b border-slate-100 pb-4 md:flex-row md:justify-between md:gap-6">
              <dt className="text-sm text-slate-500">Discovery Scan ID</dt>
              <dd className="break-all font-mono text-sm font-medium text-slate-900 md:text-right">
                {resource.scanId}
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-slate-100 pb-4 md:flex-row md:justify-between md:gap-6">
              <dt className="text-sm text-slate-500">Scan Type</dt>
              <dd className="text-sm font-medium text-slate-900">
                {resource.scanType ?? "Unknown"}
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-slate-100 pb-4 md:flex-row md:justify-between md:gap-6">
              <dt className="text-sm text-slate-500">Scan Status</dt>
              <dd>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClassName(
                    resource.scanStatus ?? "UNKNOWN",
                  )}`}
                >
                  {resource.scanStatus ?? "Unknown"}
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-b border-slate-100 pb-4 md:flex-row md:justify-between md:gap-6">
              <dt className="text-sm text-slate-500">Scan Started</dt>
              <dd className="text-sm font-medium text-slate-900">
                {formatDate(resource.scanStartedAt)}
              </dd>
            </div>
            <div className="flex flex-col gap-1 md:flex-row md:justify-between md:gap-6">
              <dt className="text-sm text-slate-500">Scan Completed</dt>
              <dd className="text-sm font-medium text-slate-900">
                {resource.scanCompletedAt
                  ? formatDate(resource.scanCompletedAt)
                  : "Not completed"}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No discovery scan is associated with this resource.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              This resource may have been created before scan provenance
              tracking was enabled.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Resource Information
        </h2>

        <dl className="mt-5 space-y-4">
          {[
            ["Resource ID", resource.resourceId],
            ["Resource ARN", resource.resourceArn ?? "Not available"],
            ["Service", resource.service],
            ["Region", resource.region],
            ["Created", formatDate(resource.createdAt)],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col gap-1 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0 md:flex-row md:justify-between md:gap-6"
            >
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="break-all font-mono text-sm font-medium text-slate-900 md:max-w-2xl md:text-right">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Resource Changes
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Differences between consecutive recorded snapshots. Only fields
          captured in snapshot metadata can be compared.
        </p>

        {scanHistory.length < 2 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Not enough snapshots to detect changes.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Run another scan that discovers this resource to establish a
              comparison baseline.
            </p>
          </div>
        ) : latestComparison ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Latest comparison
                </h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    latestComparison.changes.length > 0
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {latestComparison.changes.length > 0
                    ? `${latestComparison.changes.length} change${
                        latestComparison.changes.length === 1 ? "" : "s"
                      } detected`
                    : "No changes detected"}
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Comparing {formatDate(latestComparison.previous?.discoveredAt ?? null)}
                {" "}with{" "}
                {formatDate(latestComparison.entry.discoveredAt)}
              </p>

              {latestComparison.changes.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {latestComparison.changes.map((change) => (
                    <div
                      key={change.field}
                      className="rounded-lg border border-slate-200 p-3"
                    >
                      <p className="text-sm font-semibold text-slate-800">
                        {change.field}
                      </p>
                      <div className="mt-2 grid gap-3 md:grid-cols-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Previous value
                          </p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-red-50 p-2 text-xs text-red-800">
                            {displayValue(change.previousValue)}
                          </pre>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Current value
                          </p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-emerald-50 p-2 text-xs text-emerald-800">
                            {displayValue(change.currentValue)}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-600">
                  The resource name, ARN, and captured metadata match the
                  previous snapshot.
                </p>
              )}
            </div>

            {comparisons
              .slice(0, -1)
              .reverse()
              .map((comparison) => (
                <details
                  key={comparison.entry.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <summary className="cursor-pointer text-sm font-medium text-slate-800">
                    {formatDate(comparison.entry.discoveredAt)} —{" "}
                    {comparison.changes.length > 0
                      ? `${comparison.changes.length} change(s)`
                      : "No changes detected"}
                  </summary>
                  {comparison.changes.length > 0 ? (
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
                      {comparison.changes.map((change) => (
                        <li key={change.field}>{change.field}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      No differences were detected for this comparison.
                    </p>
                  )}
                </details>
              ))}
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Scan History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Historical snapshots of this resource from discovery scans.
          </p>
        </div>

        {scanHistory.length > 0 ? (
          <div className="mt-5 space-y-4">
            {scanHistory.map((entry) => (
              <article
                key={entry.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <h3 className="break-words text-sm font-semibold text-slate-900">
                      {entry.resourceName ?? resource.resourceId}
                    </h3>
                    <p className="mt-1 break-all font-mono text-xs text-slate-500">
                      Scan ID: {entry.scanId}
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusClassName(
                      entry.scanStatus,
                    )}`}
                  >
                    {entry.scanStatus}
                  </span>
                </div>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Scan Type
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900">
                      {entry.scanType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Discovered At
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900">
                      {formatDate(entry.discoveredAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Scan Started
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900">
                      {formatDate(entry.scanStartedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Scan Completed
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900">
                      {formatDate(entry.scanCompletedAt)}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Resource ARN at Discovery
                    </dt>
                    <dd className="mt-1 break-all font-mono text-xs text-slate-900">
                      {entry.resourceArn ?? "Not available"}
                    </dd>
                  </div>
                </dl>

                {entry.metadata &&
                Object.keys(entry.metadata).length > 0 ? (
                  <details className="mt-4 border-t border-slate-100 pt-3">
                    <summary className="cursor-pointer text-sm font-medium text-slate-700">
                      View snapshot metadata
                    </summary>
                    <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                      {JSON.stringify(entry.metadata, null, 2)}
                    </pre>
                  </details>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No scan history is available yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              A snapshot will be recorded the next time a scan discovers this
              resource.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Resource Metadata
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Metadata collected during AWS resource discovery.
          </p>
        </div>

        {metadataEntries.length > 0 ? (
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="divide-y divide-slate-200">
              {metadataEntries.map(([key, value]) => (
                <div
                  key={key}
                  className="grid gap-2 px-4 py-4 md:grid-cols-[220px_1fr]"
                >
                  <div className="text-sm font-medium text-slate-600">
                    {key}
                  </div>
                  <div className="break-all font-mono text-sm text-slate-900">
                    {typeof value === "object" && value !== null
                      ? JSON.stringify(value, null, 2)
                      : String(value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
            No metadata is available for this resource.
          </div>
        )}
      </section>
    </div>
  );
}


import Link from "next/link";
import { notFound } from "next/navigation";

import EditAccount from "./edit-account";
import TestConnection from "./test-connection";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { sql } from "@/lib/db";

type AwsAccountDetails = {
  id: string;
  accountId: string;
  name: string;
  environment: string;
  defaultRegion: string | null;
  roleArn: string;
  externalId: string | null;
  status: string;
  lastConnectedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type AwsAccountPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function statusClasses(status: string) {
  switch (status) {
    case "CONNECTED":
      return "bg-emerald-50 text-emerald-700";
    case "ERROR":
      return "bg-red-50 text-red-700";
    case "DISCONNECTED":
      return "bg-slate-100 text-slate-700";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

export default async function AwsAccountDetailsPage({
  params,
}: AwsAccountPageProps) {
  const user = await requirePermission(
    PERMISSIONS.AWS_ACCOUNT_VIEW,
  );

  const { id } = await params;

  const accounts = await sql<AwsAccountDetails[]>`
    SELECT
      id,
      account_id AS "accountId",
      name,
      environment,
      default_region AS "defaultRegion",
      role_arn AS "roleArn",
      external_id AS "externalId",
      status,
      last_connected_at AS "lastConnectedAt",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM aws_accounts
    WHERE id = ${id}
      AND organization_id = ${user.organizationId}
    LIMIT 1
  `;

  const account = accounts[0];

  if (!account) {
    notFound();
  }

  const canManageAccount =
    user.role === "SUPER_ADMIN" ||
    user.role === "CLOUD_ADMIN";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <Link
            href="/aws-accounts"
            className="text-sm text-slate-500 transition hover:text-slate-900"
          >
            ← AWS Accounts
          </Link>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            {account.name}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            AWS account {account.accountId}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <div
            className={`rounded-full px-3 py-1 text-sm font-medium ${statusClasses(
              account.status,
            )}`}
          >
            {account.status}
          </div>

          {canManageAccount && (
            <TestConnection accountId={account.id} />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Account ID
          </p>

          <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
            {account.accountId}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Environment
          </p>

          <p className="mt-2 text-lg font-semibold text-slate-900">
            {account.environment}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Default Region
          </p>

          <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
            {account.defaultRegion ?? "Not configured"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Last Connected
          </p>

          <p className="mt-2 text-sm font-semibold text-slate-900">
            {account.lastConnectedAt
              ? new Date(
                  account.lastConnectedAt,
                ).toLocaleString()
              : "Never"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Connection Configuration
          </h2>

          <div className="mt-5 space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                IAM Role ARN
              </p>

              <p className="mt-2 break-all rounded-lg bg-slate-50 p-3 font-mono text-sm text-slate-800">
                {account.roleArn}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                External ID
              </p>

              <p className="mt-2 rounded-lg bg-slate-50 p-3 font-mono text-sm text-slate-800">
                {account.externalId
                  ? "Configured"
                  : "Not configured"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Connection Model
              </p>

              <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                Cross-account IAM role with temporary STS
                credentials. Long-lived AWS access keys are
                not stored.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Account Information
          </h2>

          <dl className="mt-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-sm text-slate-500">
                Account Name
              </dt>

              <dd className="text-right text-sm font-medium text-slate-900">
                {account.name}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-sm text-slate-500">
                Environment
              </dt>

              <dd className="text-right text-sm font-medium text-slate-900">
                {account.environment}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-sm text-slate-500">
                Created
              </dt>

              <dd className="text-right text-sm font-medium text-slate-900">
                {new Date(
                  account.createdAt,
                ).toLocaleString()}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-sm text-slate-500">
                Last Updated
              </dt>

              <dd className="text-right text-sm font-medium text-slate-900">
                {new Date(
                  account.updatedAt,
                ).toLocaleString()}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {canManageAccount && (
        <EditAccount account={account} />
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Account Operations
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Access the operational areas for this AWS
              account.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href={`/resources?account=${account.id}`}
            className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <p className="text-sm font-medium text-slate-900">
              Resources
            </p>

            <p className="mt-1 text-xs text-slate-500">
              View discovered AWS resources
            </p>

            <p className="mt-3 text-xs font-medium text-slate-700">
              Open Resources →
            </p>
          </Link>

          <Link
            href="/scans"
            className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <p className="text-sm font-medium text-slate-900">
              Scans
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Run scans and view scan history
            </p>

            <p className="mt-3 text-xs font-medium text-slate-700">
              Open Scans →
            </p>
          </Link>

          <Link
            href="/assessments"
            className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <p className="text-sm font-medium text-slate-900">
              Assessments
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Review compliance assessments
            </p>

            <p className="mt-3 text-xs font-medium text-slate-700">
              Open Assessments →
            </p>
          </Link>

          <Link
            href="/findings"
            className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <p className="text-sm font-medium text-slate-900">
              Findings
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Review security and compliance findings
            </p>

            <p className="mt-3 text-xs font-medium text-slate-700">
              Open Findings →
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}

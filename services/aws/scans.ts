import "server-only";

import { sql } from "@/lib/db";

export type AwsScan = {
  id: string;
  awsAccountId: string;
  accountId: string;
  accountName: string;
  scanType: string;
  status: string;
  startedAt: string | null;
  completedAt: string | null;
  resourcesDiscovered: number;
  errorMessage: string | null;
  createdAt: string;
};

export async function listAwsScans(
  organizationId: string,
  awsAccountId?: string,
): Promise<AwsScan[]> {
  return sql<AwsScan[]>`
    SELECT
      s.id,
      s.aws_account_id AS "awsAccountId",
      a.account_id AS "accountId",
      a.name AS "accountName",
      s.scan_type AS "scanType",
      s.status,
      s.started_at AS "startedAt",
      s.completed_at AS "completedAt",
      COALESCE(s.resources_discovered, 0) AS "resourcesDiscovered",
      s.error_message AS "errorMessage",
      s.created_at AS "createdAt"
    FROM aws_scans s
    INNER JOIN aws_accounts a
      ON a.id = s.aws_account_id
    WHERE a.organization_id = ${organizationId}
      ${
        awsAccountId
          ? sql`AND s.aws_account_id = ${awsAccountId}`
          : sql``
      }
    ORDER BY s.created_at DESC
  `;
}

export async function createAwsScan(
  organizationId: string,
  awsAccountId: string,
  scanType: string,
): Promise<AwsScan> {
  const accounts = await sql<
    {
      id: string;
      accountId: string;
      accountName: string;
    }[]
  >`
    SELECT
      id,
      account_id AS "accountId",
      name AS "accountName"
    FROM aws_accounts
    WHERE id = ${awsAccountId}
      AND organization_id = ${organizationId}
    LIMIT 1
  `;

  const account = accounts[0];

  if (!account) {
    throw new Error("AWS account not found");
  }

  const [scan] = await sql<AwsScan[]>`
    INSERT INTO aws_scans (
      aws_account_id,
      scan_type,
      status
    )
    VALUES (
      ${account.id},
      ${scanType},
      'QUEUED'
    )
    RETURNING
      id,
      aws_account_id AS "awsAccountId",
      ${account.accountId} AS "accountId",
      ${account.accountName} AS "accountName",
      scan_type AS "scanType",
      status,
      started_at AS "startedAt",
      completed_at AS "completedAt",
      COALESCE(resources_discovered, 0) AS "resourcesDiscovered",
      error_message AS "errorMessage",
      created_at AS "createdAt"
  `;

  return scan;
}

export async function startAwsScan(
  organizationId: string,
  scanId: string,
): Promise<void> {
  const result = await sql`
    UPDATE aws_scans s
    SET
      status = 'RUNNING',
      started_at = COALESCE(started_at, NOW()),
      error_message = NULL
    FROM aws_accounts a
    WHERE s.id = ${scanId}
      AND s.aws_account_id = a.id
      AND a.organization_id = ${organizationId}
      AND s.status = 'QUEUED'
  `;

  if (result.count === 0) {
    throw new Error(
      "AWS scan was not found or is not queued",
    );
  }
}

export async function completeAwsScan(
  organizationId: string,
  scanId: string,
  resourcesDiscovered: number,
): Promise<void> {
  const result = await sql`
    UPDATE aws_scans s
    SET
      status = 'COMPLETED',
      completed_at = NOW(),
      resources_discovered = ${resourcesDiscovered},
      error_message = NULL
    FROM aws_accounts a
    WHERE s.id = ${scanId}
      AND s.aws_account_id = a.id
      AND a.organization_id = ${organizationId}
      AND s.status = 'RUNNING'
  `;

  if (result.count === 0) {
    throw new Error(
      "AWS scan was not found or is not running",
    );
  }
}

export async function failAwsScan(
  organizationId: string,
  scanId: string,
  errorMessage: string,
): Promise<void> {
  const result = await sql`
    UPDATE aws_scans s
    SET
      status = 'FAILED',
      completed_at = NOW(),
      error_message = ${errorMessage}
    FROM aws_accounts a
    WHERE s.id = ${scanId}
      AND s.aws_account_id = a.id
      AND a.organization_id = ${organizationId}
      AND s.status IN ('QUEUED', 'RUNNING')
  `;

  if (result.count === 0) {
    throw new Error(
      "AWS scan was not found or cannot be failed",
    );
  }
}

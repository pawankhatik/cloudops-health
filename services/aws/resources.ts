import "server-only";

import { sql } from "@/lib/db";

export type AwsResource = {
  id: string;
  awsAccountId: string;
  accountId: string;
  accountName: string;
  region: string;
  service: string;
  resourceType: string;
  resourceId: string;
  resourceArn: string | null;
  resourceName: string | null;
  metadata: unknown;
  scanId: string | null;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PersistAwsResource = {
  awsAccountId: string;
  scanId?: string | null;
  region: string;
  service: string;
  resourceType: string;
  resourceId: string;
  resourceArn?: string | null;
  resourceName?: string | null;
  metadata?: unknown;
};

export async function persistAwsResources(
  resources: PersistAwsResource[],
): Promise<number> {
  if (resources.length === 0) {
    return 0;
  }

  let persistedCount = 0;

  for (const resource of resources) {
    const metadata =
      resource.metadata === undefined || resource.metadata === null
        ? null
        : JSON.stringify(resource.metadata);

    const savedResources = await sql<{ id: string }[]>`
      INSERT INTO aws_resources (
        aws_account_id,
        scan_id,
        region,
        service,
        resource_type,
        resource_id,
        resource_arn,
        resource_name,
        metadata,
        last_seen_at,
        updated_at
      )
      VALUES (
        ${resource.awsAccountId},
        ${resource.scanId ?? null},
        ${resource.region},
        ${resource.service},
        ${resource.resourceType},
        ${resource.resourceId},
        ${resource.resourceArn ?? null},
        ${resource.resourceName ?? null},
        ${metadata},
        NOW(),
        NOW()
      )
      ON CONFLICT (
        aws_account_id,
        region,
        service,
        resource_type,
        resource_id
      )
      DO UPDATE SET
        scan_id = EXCLUDED.scan_id,
        resource_arn = EXCLUDED.resource_arn,
        resource_name = EXCLUDED.resource_name,
        metadata = EXCLUDED.metadata,
        last_seen_at = NOW(),
        updated_at = NOW()
      RETURNING id
    `;

    const savedResource = savedResources[0];

    if (!savedResource) {
      throw new Error(
        `Failed to persist AWS resource ${resource.resourceId}`,
      );
    }

    if (resource.scanId) {
      await sql`
        INSERT INTO aws_resource_scan_history (
          aws_resource_id,
          scan_id,
          resource_arn,
          resource_name,
          metadata,
          discovered_at
        )
        VALUES (
          ${savedResource.id},
          ${resource.scanId},
          ${resource.resourceArn ?? null},
          ${resource.resourceName ?? null},
          ${metadata},
          NOW()
        )
        ON CONFLICT (aws_resource_id, scan_id)
        DO NOTHING
      `;
    }

    persistedCount += 1;
  }

  return persistedCount;
}

export async function listAwsResources(
  organizationId: string,
  awsAccountId?: string,
): Promise<AwsResource[]> {
  if (awsAccountId) {
    return sql<AwsResource[]>`
      SELECT
        r.id,
        r.aws_account_id AS "awsAccountId",
        a.account_id AS "accountId",
        a.name AS "accountName",
        r.region,
        r.service,
        r.resource_type AS "resourceType",
        r.resource_id AS "resourceId",
        r.resource_arn AS "resourceArn",
        r.resource_name AS "resourceName",
        r.metadata,
        r.scan_id AS "scanId",
        r.last_seen_at AS "lastSeenAt",
        r.created_at AS "createdAt",
        r.updated_at AS "updatedAt"
      FROM aws_resources r
      INNER JOIN aws_accounts a
        ON a.id = r.aws_account_id
      WHERE a.organization_id = ${organizationId}
        AND r.aws_account_id = ${awsAccountId}
      ORDER BY
        r.last_seen_at DESC NULLS LAST,
        r.created_at DESC
    `;
  }

  return sql<AwsResource[]>`
    SELECT
      r.id,
      r.aws_account_id AS "awsAccountId",
      a.account_id AS "accountId",
      a.name AS "accountName",
      r.region,
      r.service,
      r.resource_type AS "resourceType",
      r.resource_id AS "resourceId",
      r.resource_arn AS "resourceArn",
      r.resource_name AS "resourceName",
      r.metadata,
      r.scan_id AS "scanId",
      r.last_seen_at AS "lastSeenAt",
      r.created_at AS "createdAt",
      r.updated_at AS "updatedAt"
    FROM aws_resources r
    INNER JOIN aws_accounts a
      ON a.id = r.aws_account_id
    WHERE a.organization_id = ${organizationId}
    ORDER BY
      r.last_seen_at DESC NULLS LAST,
      r.created_at DESC
  `;
}


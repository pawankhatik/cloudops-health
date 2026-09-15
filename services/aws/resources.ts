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
  lastSeenAt: string | null;
  createdAt: string;
};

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
        r.last_seen_at AS "lastSeenAt",
        r.created_at AS "createdAt"
      FROM aws_resources r
      INNER JOIN aws_accounts a
        ON a.id = r.aws_account_id
      WHERE a.organization_id = ${organizationId}
        AND r.aws_account_id = ${awsAccountId}
      ORDER BY r.last_seen_at DESC NULLS LAST, r.created_at DESC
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
      r.last_seen_at AS "lastSeenAt",
      r.created_at AS "createdAt"
    FROM aws_resources r
    INNER JOIN aws_accounts a
      ON a.id = r.aws_account_id
    WHERE a.organization_id = ${organizationId}
    ORDER BY r.last_seen_at DESC NULLS LAST, r.created_at DESC
  `;
}

export type PersistAwsResourceInput = {
  awsAccountId: string;
  region: string;
  service: string;
  resourceType: string;
  resourceId: string;
  resourceArn: string | null;
  resourceName: string | null;
  metadata: Record<string, unknown>;
};

export async function persistAwsResources(
  input: PersistAwsResourceInput[],
): Promise<number> {
  if (input.length === 0) {
    return 0;
  }

  let persisted = 0;

  for (const resource of input) {
    await sql`
      INSERT INTO aws_resources (
        aws_account_id,
        region,
        service,
        resource_type,
        resource_id,
        resource_arn,
        resource_name,
        metadata,
        last_seen_at
      )
      VALUES (
        ${resource.awsAccountId},
        ${resource.region},
        ${resource.service},
        ${resource.resourceType},
        ${resource.resourceId},
        ${resource.resourceArn},
        ${resource.resourceName},
        ${JSON.stringify(resource.metadata)}::jsonb,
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
        resource_arn = EXCLUDED.resource_arn,
        resource_name = EXCLUDED.resource_name,
        metadata = EXCLUDED.metadata,
        last_seen_at = NOW()
    `;

    persisted += 1;
  }

  return persisted;
}

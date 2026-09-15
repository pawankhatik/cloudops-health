import "server-only";

import { sql } from "@/lib/db";

export type CostRecord = {
  id: string;
  awsAccountId: string;
  accountId: string;
  accountName: string;
  date: string;
  service: string;
  region: string | null;
  usageAmount: string | null;
  usageUnit: string | null;
  unblendedCost: string;
  amortizedCost: string;
  currency: string;
  createdAt: string;
};

export async function listCostRecords(
  organizationId: string,
): Promise<CostRecord[]> {
  return sql<CostRecord[]>`
    SELECT
      c.id,
      c.aws_account_id AS "awsAccountId",
      aws.account_id AS "accountId",
      aws.name AS "accountName",
      c.date,
      c.service,
      c.region,
      c.usage_amount AS "usageAmount",
      c.usage_unit AS "usageUnit",
      c.unblended_cost AS "unblendedCost",
      c.amortized_cost AS "amortizedCost",
      c.currency,
      c.created_at AS "createdAt"
    FROM cost_records c
    INNER JOIN aws_accounts aws
      ON aws.id = c.aws_account_id
    WHERE aws.organization_id = ${organizationId}
    ORDER BY c.date DESC, c.created_at DESC
  `;
}

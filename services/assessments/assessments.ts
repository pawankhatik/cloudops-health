import "server-only";

import { sql } from "@/lib/db";

export type Assessment = {
  id: string;
  awsAccountId: string;
  accountId: string;
  accountName: string;
  name: string;
  type: string;
  status: string;
  startedAt: string | null;
  completedAt: string | null;
  score: number | null;
  createdBy: string | null;
  createdAt: string;
};

export async function listAssessments(
  organizationId: string,
): Promise<Assessment[]> {
  return sql<Assessment[]>`
    SELECT
      a.id,
      a.aws_account_id AS "awsAccountId",
      aws.account_id AS "accountId",
      aws.name AS "accountName",
      a.name,
      a.type,
      a.status,
      a.started_at AS "startedAt",
      a.completed_at AS "completedAt",
      a.score,
      a.created_by AS "createdBy",
      a.created_at AS "createdAt"
    FROM assessments a
    INNER JOIN aws_accounts aws
      ON aws.id = a.aws_account_id
    WHERE a.organization_id = ${organizationId}
    ORDER BY a.created_at DESC
  `;
}

import "server-only";

import { sql } from "@/lib/db";

export type DashboardMetrics = {
  awsAccounts: number;
  connectedAccounts: number;
  resources: number;
  openFindings: number;
  criticalFindings: number;
  highFindings: number;
  assessments: number;
  completedAssessments: number;
  costRecords: number;
};

export async function getDashboardMetrics(
  organizationId: string,
): Promise<DashboardMetrics> {
  const [metrics] = await sql<DashboardMetrics[]>`
    SELECT
      (
        SELECT COUNT(*)::int
        FROM aws_accounts
        WHERE organization_id = ${organizationId}
      ) AS "awsAccounts",

      (
        SELECT COUNT(*)::int
        FROM aws_accounts
        WHERE organization_id = ${organizationId}
          AND status = 'CONNECTED'
      ) AS "connectedAccounts",

      (
        SELECT COUNT(*)::int
        FROM aws_resources r
        INNER JOIN aws_accounts a
          ON a.id = r.aws_account_id
        WHERE a.organization_id = ${organizationId}
      ) AS "resources",

      (
        SELECT COUNT(*)::int
        FROM findings
        WHERE organization_id = ${organizationId}
          AND status = 'OPEN'
      ) AS "openFindings",

      (
        SELECT COUNT(*)::int
        FROM findings
        WHERE organization_id = ${organizationId}
          AND severity = 'CRITICAL'
          AND status = 'OPEN'
      ) AS "criticalFindings",

      (
        SELECT COUNT(*)::int
        FROM findings
        WHERE organization_id = ${organizationId}
          AND severity = 'HIGH'
          AND status = 'OPEN'
      ) AS "highFindings",

      (
        SELECT COUNT(*)::int
        FROM assessments
        WHERE organization_id = ${organizationId}
      ) AS "assessments",

      (
        SELECT COUNT(*)::int
        FROM assessments
        WHERE organization_id = ${organizationId}
          AND status = 'COMPLETED'
      ) AS "completedAssessments",

      (
        SELECT COUNT(*)::int
        FROM cost_records c
        INNER JOIN aws_accounts a
          ON a.id = c.aws_account_id
        WHERE a.organization_id = ${organizationId}
      ) AS "costRecords"
  `;

  return metrics;
}

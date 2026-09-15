import "server-only";

import { sql } from "@/lib/db";

export type ReportSummary = {
  awsAccounts: number;
  connectedAccounts: number;
  assessments: number;
  completedAssessments: number;
  findings: number;
  openFindings: number;
  criticalFindings: number;
  highFindings: number;
  costRecords: number;
};

export async function getReportSummary(
  organizationId: string,
): Promise<ReportSummary> {
  const [summary] = await sql<ReportSummary[]>`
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
        FROM findings
        WHERE organization_id = ${organizationId}
      ) AS "findings",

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
      ) AS "criticalFindings",

      (
        SELECT COUNT(*)::int
        FROM findings
        WHERE organization_id = ${organizationId}
          AND severity = 'HIGH'
      ) AS "highFindings",

      (
        SELECT COUNT(*)::int
        FROM cost_records c
        INNER JOIN aws_accounts aws
          ON aws.id = c.aws_account_id
        WHERE aws.organization_id = ${organizationId}
      ) AS "costRecords"
  `;

  return summary;
}

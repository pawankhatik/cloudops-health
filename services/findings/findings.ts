import "server-only";

import { sql } from "@/lib/db";

export type Finding = {
  id: string;
  awsAccountId: string;
  accountId: string;
  accountName: string;
  assessmentId: string | null;
  assessmentName: string | null;
  controlId: string | null;
  controlName: string | null;
  awsResourceId: string | null;
  resourceId: string | null;
  resourceName: string | null;
  title: string;
  description: string | null;
  severity: string;
  status: string;
  firstDetectedAt: string;
  lastDetectedAt: string;
  resolvedAt: string | null;
  assignedTo: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function listFindings(
  organizationId: string,
): Promise<Finding[]> {
  return sql<Finding[]>`
    SELECT
      f.id,
      f.aws_account_id AS "awsAccountId",
      aws.account_id AS "accountId",
      aws.name AS "accountName",

      f.assessment_id AS "assessmentId",
      a.name AS "assessmentName",

      f.control_id AS "controlId",
      c.name AS "controlName",

      f.aws_resource_id AS "awsResourceId",
      r.resource_id AS "resourceId",
      r.resource_name AS "resourceName",

      f.title,
      f.description,
      f.severity,
      f.status,
      f.first_detected_at AS "firstDetectedAt",
      f.last_detected_at AS "lastDetectedAt",
      f.resolved_at AS "resolvedAt",
      f.assigned_to AS "assignedTo",
      f.resolution_note AS "resolutionNote",
      f.created_at AS "createdAt",
      f.updated_at AS "updatedAt"
    FROM findings f

    INNER JOIN aws_accounts aws
      ON aws.id = f.aws_account_id

    LEFT JOIN assessments a
      ON a.id = f.assessment_id

    LEFT JOIN controls c
      ON c.id = f.control_id

    LEFT JOIN aws_resources r
      ON r.id = f.aws_resource_id

    WHERE f.organization_id = ${organizationId}

    ORDER BY
      CASE f.severity
        WHEN 'CRITICAL' THEN 1
        WHEN 'HIGH' THEN 2
        WHEN 'MEDIUM' THEN 3
        WHEN 'LOW' THEN 4
        ELSE 5
      END,
      f.last_detected_at DESC
  `;
}

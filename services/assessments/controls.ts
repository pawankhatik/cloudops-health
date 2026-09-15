import "server-only";

import { sql } from "@/lib/db";

export type ComplianceControl = {
  id: string;
  controlCode: string;
  name: string;
  description: string | null;
  category: string;
  service: string | null;
  severity: string;
  framework: string | null;
  remediation: string | null;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function listComplianceControls(): Promise<
  ComplianceControl[]
> {
  return sql<ComplianceControl[]>`
    SELECT
      id,
      control_code AS "controlCode",
      name,
      description,
      category,
      service,
      severity,
      framework,
      remediation,
      enabled,
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM controls
    ORDER BY
      category ASC,
      CASE severity
        WHEN 'CRITICAL' THEN 1
        WHEN 'HIGH' THEN 2
        WHEN 'MEDIUM' THEN 3
        WHEN 'LOW' THEN 4
        ELSE 5
      END,
      control_code ASC
  `;
}

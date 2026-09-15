import "server-only";

import { sql } from "@/lib/db";

export type OrganizationSettings = {
  id: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export async function getOrganizationSettings(
  organizationId: string,
): Promise<OrganizationSettings | null> {
  const rows = await sql<OrganizationSettings[]>`
    SELECT
      id,
      name,
      slug,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM organizations
    WHERE id = ${organizationId}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

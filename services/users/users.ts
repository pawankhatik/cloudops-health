import "server-only";

import { sql } from "@/lib/db";

export type OrganizationUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  identityProvider: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function listOrganizationUsers(
  organizationId: string,
): Promise<OrganizationUser[]> {
  return sql<OrganizationUser[]>`
    SELECT
      u.id,
      u.email,
      u.name,
      r.name AS "role",
      u.status,
      u.identity_provider AS "identityProvider",
      u.last_login_at AS "lastLoginAt",
      u.created_at AS "createdAt",
      u.updated_at AS "updatedAt"
    FROM users u
    INNER JOIN roles r
      ON r.id = u.role_id
    WHERE u.organization_id = ${organizationId}
    ORDER BY u.created_at ASC
  `;
}

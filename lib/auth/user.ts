import "server-only";

import { sql } from "@/lib/db";

export type AppUser = {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: string;
};

export async function findUserByDevelopmentIdentity(
  identity: string,
): Promise<AppUser | null> {
  const normalizedIdentity = identity.trim();

  if (!normalizedIdentity) {
    return null;
  }

  const rows = await sql<
    {
      id: string;
      organization_id: string;
      email: string;
      name: string;
      role: string;
    }[]
  >`
    SELECT
      u.id,
      u.organization_id,
      u.email,
      u.name,
      r.name AS role
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    WHERE u.identity_provider = 'DEVELOPMENT'
      AND u.status = 'ACTIVE'
      AND (
        u.identity_subject = ${normalizedIdentity}
        OR LOWER(u.email) = LOWER(${normalizedIdentity})
      )
    LIMIT 1
  `;

  const user = rows[0];

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    organizationId: user.organization_id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}


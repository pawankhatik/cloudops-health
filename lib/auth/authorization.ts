import "server-only";

import { auth } from "@/auth";
import { sql } from "@/lib/db";

import {
  getRolePermissions,
  hasPermission,
  type Permission,
  type Role,
} from "@/lib/auth/permissions";

type CurrentUser = {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  role: Role;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();

  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  const users = await sql<CurrentUser[]>`
    SELECT
      u.id,
      u.organization_id AS "organizationId",
      u.name,
      u.email,
      r.name AS role
    FROM users u
    INNER JOIN roles r
      ON r.id = u.role_id
    WHERE u.id = ${userId}
      AND u.status = 'ACTIVE'
    LIMIT 1
  `;

  const user = users[0];

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    organizationId: user.organizationId,
    name: user.name,
    email: user.email,
    role: user.role as Role,
  };
}

export async function requirePermission(
  permission: Permission,
) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("UNAUTHENTICATED");
  }

  if (!hasPermission(user.role, permission)) {
    throw new Error("FORBIDDEN");
  }

  return user;
}

export async function getCurrentUserPermissions() {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  return getRolePermissions(user.role);
}

import "server-only";

import { auth } from "@/auth";
import {
  getRolePermissions,
  hasPermission,
  type Permission,
  type Role,
} from "@/lib/auth/permissions";

export async function getCurrentUser() {
  const session = await auth();

  if (
    !session?.user?.id ||
    !session.user.role ||
    !session.user.organizationId
  ) {
    return null;
  }

  return {
    id: session.user.id,
    organizationId: session.user.organizationId,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    role: session.user.role as Role,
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

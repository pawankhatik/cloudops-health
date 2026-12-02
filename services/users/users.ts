import "server-only";

import { sql } from "@/lib/db";

export const USER_ROLES = [
  "SUPER_ADMIN",
  "CLOUD_ADMIN",
  "DEVOPS_ENGINEER",
  "VIEWER",
] as const;

export const USER_STATUSES = [
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type UserStatus = (typeof USER_STATUSES)[number];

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

export type CreateOrganizationUserInput = {
  organizationId: string;
  name: string;
  email: string;
  role: string;
  status?: string;
};

export type UpdateOrganizationUserInput = {
  organizationId: string;
  userId: string;
  name: string;
  role: string;
  status: string;
};

export type UserProfile = {
  id: string;
  email: string;
  name: string;
  role: string;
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

export async function getOrganizationUser(
  organizationId: string,
  userId: string,
): Promise<OrganizationUser | null> {
  const [user] = await sql<OrganizationUser[]>`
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
    WHERE u.id = ${userId}
      AND u.organization_id = ${organizationId}
    LIMIT 1
  `;

  return user ?? null;
}

export async function createOrganizationUser(
  input: CreateOrganizationUserInput,
): Promise<OrganizationUser> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const role = input.role.trim();
  const status = input.status ?? "ACTIVE";

  const [createdUser] = await sql<OrganizationUser[]>`
    INSERT INTO users (
      organization_id,
      role_id,
      email,
      name,
      identity_provider,
      identity_subject,
      status
    )
    SELECT
      ${input.organizationId},
      r.id,
      ${email},
      ${name},
      'DEVELOPMENT',
      ${"dev-user-" + crypto.randomUUID()},
      ${status}
    FROM roles r
    WHERE r.name = ${role}
    RETURNING
      id,
      email,
      name,
      status,
      identity_provider AS "identityProvider",
      last_login_at AS "lastLoginAt",
      created_at AS "createdAt",
      updated_at AS "updatedAt",
      (
        SELECT name
        FROM roles
        WHERE roles.id = users.role_id
      ) AS "role"
  `;

  if (!createdUser) {
    throw new Error(`Role "${role}" was not found`);
  }

  return createdUser;
}

export async function updateOrganizationUser(
  input: UpdateOrganizationUserInput,
): Promise<OrganizationUser> {
  const name = input.name.trim();
  const role = input.role.trim();
  const status = input.status.trim();

  const [updatedUser] = await sql<OrganizationUser[]>`
    UPDATE users u
    SET
      name = ${name},
      role_id = r.id,
      status = ${status},
      updated_at = NOW()
    FROM roles r
    WHERE u.id = ${input.userId}
      AND u.organization_id = ${input.organizationId}
      AND r.name = ${role}
    RETURNING
      u.id,
      u.email,
      u.name,
      r.name AS "role",
      u.status,
      u.identity_provider AS "identityProvider",
      u.last_login_at AS "lastLoginAt",
      u.created_at AS "createdAt",
      u.updated_at AS "updatedAt"
  `;

  if (!updatedUser) {
    const existingUser = await getOrganizationUser(
      input.organizationId,
      input.userId,
    );

    if (!existingUser) {
      throw new Error("USER_NOT_FOUND");
    }

    throw new Error(`Role "${role}" was not found`);
  }

  return updatedUser;
}

export async function updateUserProfile(
  userId: string,
  name: string,
): Promise<UserProfile> {
  const [updatedUser] = await sql<UserProfile[]>`
    UPDATE users u
    SET
      name = ${name},
      updated_at = NOW()
    FROM roles r
    WHERE u.id = ${userId}
      AND r.id = u.role_id
    RETURNING
      u.id,
      u.email,
      u.name,
      r.name AS "role"
  `;

  if (!updatedUser) {
    throw new Error("USER_NOT_FOUND");
  }

  return updatedUser;
}

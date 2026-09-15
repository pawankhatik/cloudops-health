import dotenv from "dotenv";
import postgres from "postgres";

dotenv.config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

const sql = postgres(process.env.DATABASE_URL);

const roles = [
  {
    name: "SUPER_ADMIN",
    description: "Full Infranoro platform access",
  },
  {
    name: "CLOUD_ADMIN",
    description: "Cloud infrastructure administration access",
  },
  {
    name: "DEVOPS_ENGINEER",
    description: "Cloud operations and assessment access",
  },
  {
    name: "VIEWER",
    description: "Read-only Infranoro access",
  },
];

const permissions = [
  ["dashboard:view", "View the Infranoro dashboard"],
  ["aws_account:view", "View AWS accounts"],
  ["aws_account:manage", "Manage AWS accounts"],
  ["resource:view", "View cloud resources"],
  ["assessment:view", "View assessments"],
  ["assessment:run", "Run assessments"],
  ["finding:view", "View findings"],
  ["finding:manage", "Manage findings"],
  ["cost:view", "View cloud costs"],
  ["report:view", "View reports"],
  ["report:generate", "Generate reports"],
  ["user:view", "View users and roles"],
  ["user:manage", "Manage users and roles"],
  ["settings:view", "View settings"],
  ["settings:manage", "Manage settings"],
];

const rolePermissions = {
  SUPER_ADMIN: permissions.map(([name]) => name),

  CLOUD_ADMIN: [
    "dashboard:view",
    "aws_account:view",
    "aws_account:manage",
    "resource:view",
    "assessment:view",
    "assessment:run",
    "finding:view",
    "finding:manage",
    "cost:view",
    "report:view",
    "report:generate",
    "user:view",
    "settings:view",
  ],

  DEVOPS_ENGINEER: [
    "dashboard:view",
    "aws_account:view",
    "resource:view",
    "assessment:view",
    "assessment:run",
    "finding:view",
    "finding:manage",
    "cost:view",
    "report:view",
    "report:generate",
  ],

  VIEWER: [
    "dashboard:view",
    "aws_account:view",
    "resource:view",
    "assessment:view",
    "finding:view",
    "cost:view",
    "report:view",
  ],
};

const devUsers = [
  {
    email: "admin@cloudops.local",
    name: "Infranoro Admin",
    role: "SUPER_ADMIN",
    identitySubject: "dev-super-admin",
  },
  {
    email: "cloudadmin@cloudops.local",
    name: "Cloud Admin",
    role: "CLOUD_ADMIN",
    identitySubject: "dev-cloud-admin",
  },
  {
    email: "devops@cloudops.local",
    name: "DevOps Engineer",
    role: "DEVOPS_ENGINEER",
    identitySubject: "dev-devops-engineer",
  },
  {
    email: "viewer@cloudops.local",
    name: "Infranoro Viewer",
    role: "VIEWER",
    identitySubject: "dev-viewer",
  },
];

try {
  await sql.begin(async (tx) => {
    const [organization] = await tx`
      INSERT INTO organizations (
        name,
        slug,
        status
      )
      VALUES (
        'Infranoro Development',
        'cloudops-development',
        'ACTIVE'
      )
      ON CONFLICT (slug)
      DO UPDATE SET
        name = EXCLUDED.name,
        status = EXCLUDED.status
      RETURNING id
    `;

    console.log(`Organization: ${organization.id}`);

    const roleIds = new Map();

    for (const role of roles) {
      const [row] = await tx`
        INSERT INTO roles (
          name,
          description
        )
        VALUES (
          ${role.name},
          ${role.description}
        )
        ON CONFLICT (name)
        DO UPDATE SET
          description = EXCLUDED.description
        RETURNING id, name
      `;

      roleIds.set(row.name, row.id);
    }

    console.log(`Roles: ${roleIds.size}`);

    const permissionIds = new Map();

    for (const [name, description] of permissions) {
      const [row] = await tx`
        INSERT INTO permissions (
          name,
          description
        )
        VALUES (
          ${name},
          ${description}
        )
        ON CONFLICT (name)
        DO UPDATE SET
          description = EXCLUDED.description
        RETURNING id, name
      `;

      permissionIds.set(row.name, row.id);
    }

    console.log(`Permissions: ${permissionIds.size}`);

    for (const [roleName, permissionNames] of Object.entries(
      rolePermissions,
    )) {
      const roleId = roleIds.get(roleName);

      for (const permissionName of permissionNames) {
        const permissionId = permissionIds.get(permissionName);

        await tx`
          INSERT INTO role_permissions (
            role_id,
            permission_id
          )
          VALUES (
            ${roleId},
            ${permissionId}
          )
          ON CONFLICT DO NOTHING
        `;
      }
    }

    console.log("Role permissions: seeded");

    for (const user of devUsers) {
      const roleId = roleIds.get(user.role);

      await tx`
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
          ${organization.id},
          ${roleId},
          ${user.email},
          ${user.name},
          'DEVELOPMENT',
          ${user.identitySubject},
          'ACTIVE'
        WHERE NOT EXISTS (
          SELECT 1
          FROM users
          WHERE identity_provider = 'DEVELOPMENT'
            AND identity_subject = ${user.identitySubject}
        )
      `;
    }

    console.log("Development users: seeded");
  });

  console.log("Development database seed completed successfully.");
} finally {
  await sql.end();
}

import "server-only";

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  CLOUD_ADMIN: "CLOUD_ADMIN",
  DEVOPS_ENGINEER: "DEVOPS_ENGINEER",
  VIEWER: "VIEWER",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard:view",

  AWS_ACCOUNT_VIEW: "aws_account:view",
  AWS_ACCOUNT_MANAGE: "aws_account:manage",

  RESOURCE_VIEW: "resource:view",

  ASSESSMENT_VIEW: "assessment:view",
  ASSESSMENT_RUN: "assessment:run",

  FINDING_VIEW: "finding:view",
  FINDING_MANAGE: "finding:manage",

  COST_VIEW: "cost:view",

  REPORT_VIEW: "report:view",
  REPORT_GENERATE: "report:generate",

  USER_VIEW: "user:view",
  USER_MANAGE: "user:manage",

  SETTINGS_VIEW: "settings:view",
  SETTINGS_MANAGE: "settings:manage",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  SUPER_ADMIN: Object.values(PERMISSIONS),

  CLOUD_ADMIN: [
    PERMISSIONS.DASHBOARD_VIEW,

    PERMISSIONS.AWS_ACCOUNT_VIEW,
    PERMISSIONS.AWS_ACCOUNT_MANAGE,

    PERMISSIONS.RESOURCE_VIEW,

    PERMISSIONS.ASSESSMENT_VIEW,
    PERMISSIONS.ASSESSMENT_RUN,

    PERMISSIONS.FINDING_VIEW,
    PERMISSIONS.FINDING_MANAGE,

    PERMISSIONS.COST_VIEW,

    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_GENERATE,

    PERMISSIONS.USER_VIEW,

    PERMISSIONS.SETTINGS_VIEW,
  ],

  DEVOPS_ENGINEER: [
    PERMISSIONS.DASHBOARD_VIEW,

    PERMISSIONS.AWS_ACCOUNT_VIEW,

    PERMISSIONS.RESOURCE_VIEW,

    PERMISSIONS.ASSESSMENT_VIEW,
    PERMISSIONS.ASSESSMENT_RUN,

    PERMISSIONS.FINDING_VIEW,
    PERMISSIONS.FINDING_MANAGE,

    PERMISSIONS.COST_VIEW,

    PERMISSIONS.REPORT_VIEW,
    PERMISSIONS.REPORT_GENERATE,
  ],

  VIEWER: [
    PERMISSIONS.DASHBOARD_VIEW,

    PERMISSIONS.AWS_ACCOUNT_VIEW,

    PERMISSIONS.RESOURCE_VIEW,

    PERMISSIONS.ASSESSMENT_VIEW,

    PERMISSIONS.FINDING_VIEW,

    PERMISSIONS.COST_VIEW,

    PERMISSIONS.REPORT_VIEW,
  ],
};

export function hasPermission(
  role: Role,
  permission: Permission,
): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRolePermissions(
  role: Role,
): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

import { describe, expect, it } from "vitest";

import {
  getRolePermissions,
  hasPermission,
  PERMISSIONS,
  ROLES,
} from "@/lib/auth/permissions";

describe("RBAC permissions", () => {
  it("SUPER_ADMIN has every permission", () => {
    const permissions = getRolePermissions(ROLES.SUPER_ADMIN);

    for (const permission of Object.values(PERMISSIONS)) {
      expect(permissions).toContain(permission);
      expect(
        hasPermission(ROLES.SUPER_ADMIN, permission),
      ).toBe(true);
    }
  });

  it("CLOUD_ADMIN can manage AWS accounts", () => {
    expect(
      hasPermission(
        ROLES.CLOUD_ADMIN,
        PERMISSIONS.AWS_ACCOUNT_MANAGE,
      ),
    ).toBe(true);
  });

  it("CLOUD_ADMIN cannot manage users", () => {
    expect(
      hasPermission(
        ROLES.CLOUD_ADMIN,
        PERMISSIONS.USER_MANAGE,
      ),
    ).toBe(false);
  });

  it("DEVOPS_ENGINEER can run assessments", () => {
    expect(
      hasPermission(
        ROLES.DEVOPS_ENGINEER,
        PERMISSIONS.ASSESSMENT_RUN,
      ),
    ).toBe(true);
  });

  it("DEVOPS_ENGINEER cannot manage AWS accounts", () => {
    expect(
      hasPermission(
        ROLES.DEVOPS_ENGINEER,
        PERMISSIONS.AWS_ACCOUNT_MANAGE,
      ),
    ).toBe(false);
  });

  it("VIEWER has read-only access", () => {
    expect(
      hasPermission(
        ROLES.VIEWER,
        PERMISSIONS.DASHBOARD_VIEW,
      ),
    ).toBe(true);

    expect(
      hasPermission(
        ROLES.VIEWER,
        PERMISSIONS.AWS_ACCOUNT_VIEW,
      ),
    ).toBe(true);

    expect(
      hasPermission(
        ROLES.VIEWER,
        PERMISSIONS.AWS_ACCOUNT_MANAGE,
      ),
    ).toBe(false);

    expect(
      hasPermission(
        ROLES.VIEWER,
        PERMISSIONS.ASSESSMENT_RUN,
      ),
    ).toBe(false);

    expect(
      hasPermission(
        ROLES.VIEWER,
        PERMISSIONS.USER_MANAGE,
      ),
    ).toBe(false);
  });
});

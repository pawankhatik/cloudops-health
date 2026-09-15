import "server-only";

import {
  PERMISSIONS,
  type Permission,
} from "@/lib/auth/permissions";

export type NavigationItem = {
  label: string;
  href: string;
  permission: Permission;
};

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/",
    permission: PERMISSIONS.DASHBOARD_VIEW,
  },
  {
    label: "AWS Accounts",
    href: "/aws-accounts",
    permission: PERMISSIONS.AWS_ACCOUNT_VIEW,
  },
  {
    label: "Cloud Resources",
    href: "/resources",
    permission: PERMISSIONS.RESOURCE_VIEW,
  },
  {
    label: "AWS Scans",
    href: "/scans",
    permission: PERMISSIONS.RESOURCE_VIEW,
  },
  {
    label: "Assessments",
    href: "/assessments",
    permission: PERMISSIONS.ASSESSMENT_VIEW,
  },
  {
    label: "Compliance",
    href: "/compliance",
    permission: PERMISSIONS.ASSESSMENT_VIEW,
  },
  {
    label: "Findings",
    href: "/findings",
    permission: PERMISSIONS.FINDING_VIEW,
  },
  {
    label: "Cost",
    href: "/cost",
    permission: PERMISSIONS.COST_VIEW,
  },
  {
    label: "Reports",
    href: "/reports",
    permission: PERMISSIONS.REPORT_VIEW,
  },
  {
    label: "Users & Roles",
    href: "/users",
    permission: PERMISSIONS.USER_VIEW,
  },
  {
    label: "Settings",
    href: "/settings",
    permission: PERMISSIONS.SETTINGS_VIEW,
  },
];

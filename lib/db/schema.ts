import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Organizations
 *
 * Top-level tenant/company boundary.
 */
export const organizations = pgTable(
  "organizations",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    name: varchar("name", { length: 255 }).notNull(),

    slug: varchar("slug", { length: 100 }).notNull().unique(),

    status: varchar("status", { length: 30 })
      .notNull()
      .default("ACTIVE"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    statusIdx: index("organizations_status_idx").on(
      table.status,
    ),
  }),
);

/**
 * Roles
 */
export const roles = pgTable("roles", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 50 }).notNull().unique(),

  description: text("description"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

/**
 * Permissions
 */
export const permissions = pgTable("permissions", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 100 }).notNull().unique(),

  description: text("description"),
});

/**
 * Role ↔ Permission mapping
 */
export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, {
        onDelete: "cascade",
      }),

    permissionId: uuid("permission_id")
      .notNull()
      .references(() => permissions.id, {
        onDelete: "cascade",
      }),
  },
  (table) => ({
    pk: primaryKey({
      columns: [table.roleId, table.permissionId],
    }),

    permissionIdx: index(
      "role_permissions_permission_idx",
    ).on(table.permissionId),
  }),
);

/**
 * Users
 *
 * Authentication is handled by Microsoft Entra ID.
 * Passwords are never stored in this database.
 */
export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),

    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id),

    email: varchar("email", { length: 320 }).notNull(),

    name: varchar("name", { length: 255 }).notNull(),

    // Microsoft Entra ID
    identityProvider: varchar("identity_provider", {
      length: 50,
    })
      .notNull()
      .default("MICROSOFT_ENTRA_ID"),

    identitySubject: varchar("identity_subject", {
      length: 255,
    }).notNull(),

    status: varchar("status", { length: 30 })
      .notNull()
      .default("ACTIVE"),

    lastLoginAt: timestamp("last_login_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    organizationIdx: index("users_organization_idx").on(
      table.organizationId,
    ),

    roleIdx: index("users_role_idx").on(table.roleId),

    identityIdx: index("users_identity_idx").on(
      table.identityProvider,
      table.identitySubject,
    ),

    statusIdx: index("users_status_idx").on(table.status),
  }),
);

/**
 * AWS Accounts
 *
 * We store role information.
 * Long-lived AWS access keys are never stored.
 */
export const awsAccounts = pgTable(
  "aws_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),

    accountId: varchar("account_id", {
      length: 12,
    }).notNull(),

    name: varchar("name", {
      length: 255,
    }).notNull(),

    environment: varchar("environment", {
      length: 30,
    }).notNull(),

    status: varchar("status", {
      length: 30,
    })
      .notNull()
      .default("PENDING"),

    roleArn: varchar("role_arn", {
      length: 2048,
    }).notNull(),

    externalId: varchar("external_id", {
      length: 255,
    }),

    defaultRegion: varchar("default_region", {
      length: 50,
    }),

    lastConnectedAt: timestamp("last_connected_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    organizationIdx: index(
      "aws_accounts_organization_idx",
    ).on(table.organizationId),

    accountIdIdx: index(
      "aws_accounts_account_id_idx",
    ).on(table.accountId),

    statusIdx: index("aws_accounts_status_idx").on(
      table.status,
    ),

    environmentIdx: index(
      "aws_accounts_environment_idx",
    ).on(table.environment),

    organizationAccountUnique: unique(
      "aws_accounts_organization_account_unique",
    ).on(
      table.organizationId,
      table.accountId,
    ),
  }),
);

/**
 * AWS Resources
 */
export const awsResources = pgTable(
  "aws_resources",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    awsAccountId: uuid("aws_account_id")
      .notNull()
      .references(() => awsAccounts.id, {
        onDelete: "cascade",
      }),

    scanId: uuid("scan_id").references(
      () => awsScans.id,
      {
        onDelete: "set null",
      },
    ),

    region: varchar("region", {
      length: 50,
    }).notNull(),

    service: varchar("service", {
      length: 100,
    }).notNull(),

    resourceType: varchar("resource_type", {
      length: 150,
    }).notNull(),

    resourceId: varchar("resource_id", {
      length: 500,
    }).notNull(),

    resourceArn: varchar("resource_arn", {
      length: 2048,
    }),

    resourceName: varchar("resource_name", {
      length: 500,
    }),

    metadata: jsonb("metadata"),

    lastSeenAt: timestamp("last_seen_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    accountIdx: index(
      "aws_resources_account_idx",
    ).on(table.awsAccountId),

    scanIdx: index("aws_resources_scan_idx").on(
      table.scanId,
    ),

    resourceIdx: index(
      "aws_resources_resource_idx",
    ).on(table.resourceId),

    arnIdx: index("aws_resources_arn_idx").on(
      table.resourceArn,
    ),

    serviceRegionIdx: index(
      "aws_resources_service_region_idx",
    ).on(table.service, table.region),

    lastSeenIdx: index(
      "aws_resources_last_seen_idx",
    ).on(table.lastSeenAt),

    resourceIdentityUnique: unique(
      "aws_resources_identity_unique",
    ).on(
      table.awsAccountId,
      table.region,
      table.service,
      table.resourceType,
      table.resourceId,
    ),
  }),
);

/**
 * AWS Scans
 */
export const awsScans = pgTable(
  "aws_scans",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    awsAccountId: uuid("aws_account_id")
      .notNull()
      .references(() => awsAccounts.id, {
        onDelete: "cascade",
      }),

    scanType: varchar("scan_type", {
      length: 50,
    }).notNull(),

    status: varchar("status", {
      length: 30,
    })
      .notNull()
      .default("QUEUED"),

    startedAt: timestamp("started_at", {
      withTimezone: true,
    }),

    completedAt: timestamp("completed_at", {
      withTimezone: true,
    }),

    resourcesDiscovered: integer(
      "resources_discovered",
    ).default(0),

    errorMessage: text("error_message"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    accountIdx: index("aws_scans_account_idx").on(
      table.awsAccountId,
    ),

    statusIdx: index("aws_scans_status_idx").on(
      table.status,
    ),

    createdAtIdx: index(
      "aws_scans_created_at_idx",
    ).on(table.createdAt),
  }),
);

/**
 * Controls
 */
export const controls = pgTable(
  "controls",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    controlCode: varchar("control_code", {
      length: 100,
    })
      .notNull()
      .unique(),

    name: varchar("name", {
      length: 255,
    }).notNull(),

    description: text("description"),

    category: varchar("category", {
      length: 100,
    }).notNull(),

    service: varchar("service", {
      length: 100,
    }),

    severity: varchar("severity", {
      length: 30,
    }).notNull(),

    framework: varchar("framework", {
      length: 100,
    }),

    remediation: text("remediation"),

    enabled: boolean("enabled")
      .notNull()
      .default(true),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    categoryIdx: index("controls_category_idx").on(
      table.category,
    ),

    serviceIdx: index("controls_service_idx").on(
      table.service,
    ),

    severityIdx: index("controls_severity_idx").on(
      table.severity,
    ),

    enabledIdx: index("controls_enabled_idx").on(
      table.enabled,
    ),
  }),
);

/**
 * Assessments
 */
export const assessments = pgTable(
  "assessments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),

    awsAccountId: uuid("aws_account_id")
      .notNull()
      .references(() => awsAccounts.id),

    name: varchar("name", {
      length: 255,
    }).notNull(),

    type: varchar("type", {
      length: 50,
    }).notNull(),

    status: varchar("status", {
      length: 30,
    })
      .notNull()
      .default("QUEUED"),

    startedAt: timestamp("started_at", {
      withTimezone: true,
    }),

    completedAt: timestamp("completed_at", {
      withTimezone: true,
    }),

    score: integer("score"),

    createdBy: uuid("created_by").references(
      () => users.id,
    ),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    organizationIdx: index(
      "assessments_organization_idx",
    ).on(table.organizationId),

    accountIdx: index("assessments_account_idx").on(
      table.awsAccountId,
    ),

    statusIdx: index("assessments_status_idx").on(
      table.status,
    ),

    createdAtIdx: index(
      "assessments_created_at_idx",
    ).on(table.createdAt),
  }),
);

/**
 * Assessment Results
 */
export const assessmentResults = pgTable(
  "assessment_results",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, {
        onDelete: "cascade",
      }),

    controlId: uuid("control_id")
      .notNull()
      .references(() => controls.id),

    awsResourceId: uuid(
      "aws_resource_id",
    ).references(() => awsResources.id),

    status: varchar("status", {
      length: 30,
    }).notNull(),

    actualValue: text("actual_value"),

    expectedValue: text("expected_value"),

    details: jsonb("details"),

    evaluatedAt: timestamp("evaluated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    assessmentIdx: index(
      "assessment_results_assessment_idx",
    ).on(table.assessmentId),

    controlIdx: index(
      "assessment_results_control_idx",
    ).on(table.controlId),

    resourceIdx: index(
      "assessment_results_resource_idx",
    ).on(table.awsResourceId),

    statusIdx: index(
      "assessment_results_status_idx",
    ).on(table.status),
  }),
);

/**
 * Findings
 */
export const findings = pgTable(
  "findings",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),

    awsAccountId: uuid("aws_account_id")
      .notNull()
      .references(() => awsAccounts.id),

    assessmentId: uuid("assessment_id").references(
      () => assessments.id,
    ),

    controlId: uuid("control_id").references(
      () => controls.id,
    ),

    awsResourceId: uuid(
      "aws_resource_id",
    ).references(() => awsResources.id),

    title: varchar("title", {
      length: 500,
    }).notNull(),

    description: text("description"),

    severity: varchar("severity", {
      length: 30,
    }).notNull(),

    status: varchar("status", {
      length: 30,
    })
      .notNull()
      .default("OPEN"),

    firstDetectedAt: timestamp(
      "first_detected_at",
      {
        withTimezone: true,
      },
    )
      .defaultNow()
      .notNull(),

    lastDetectedAt: timestamp(
      "last_detected_at",
      {
        withTimezone: true,
      },
    )
      .defaultNow()
      .notNull(),

    resolvedAt: timestamp("resolved_at", {
      withTimezone: true,
    }),

    assignedTo: uuid("assigned_to").references(
      () => users.id,
    ),

    resolutionNote: text("resolution_note"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    organizationIdx: index(
      "findings_organization_idx",
    ).on(table.organizationId),

    accountIdx: index("findings_account_idx").on(
      table.awsAccountId,
    ),

    assessmentIdx: index(
      "findings_assessment_idx",
    ).on(table.assessmentId),

    controlIdx: index("findings_control_idx").on(
      table.controlId,
    ),

    resourceIdx: index(
      "findings_resource_idx",
    ).on(table.awsResourceId),

    statusIdx: index("findings_status_idx").on(
      table.status,
    ),

    severityIdx: index(
      "findings_severity_idx",
    ).on(table.severity),

    assignedToIdx: index(
      "findings_assigned_to_idx",
    ).on(table.assignedTo),

    lastDetectedIdx: index(
      "findings_last_detected_idx",
    ).on(table.lastDetectedAt),
  }),
);

/**
 * Finding History
 */
export const findingHistory = pgTable(
  "finding_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    findingId: uuid("finding_id")
      .notNull()
      .references(() => findings.id, {
        onDelete: "cascade",
      }),

    oldStatus: varchar("old_status", {
      length: 30,
    }),

    newStatus: varchar("new_status", {
      length: 30,
    }).notNull(),

    changedBy: uuid("changed_by").references(
      () => users.id,
    ),

    comment: text("comment"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    findingIdx: index(
      "finding_history_finding_idx",
    ).on(table.findingId),

    changedByIdx: index(
      "finding_history_changed_by_idx",
    ).on(table.changedBy),

    createdAtIdx: index(
      "finding_history_created_at_idx",
    ).on(table.createdAt),
  }),
);

/**
 * AWS Cost Records
 */
export const costRecords = pgTable(
  "cost_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    awsAccountId: uuid("aws_account_id")
      .notNull()
      .references(() => awsAccounts.id, {
        onDelete: "cascade",
      }),

    date: date("date").notNull(),

    service: varchar("service", {
      length: 150,
    }).notNull(),

    region: varchar("region", {
      length: 50,
    }),

    usageAmount: text("usage_amount"),

    usageUnit: varchar("usage_unit", {
      length: 50,
    }),

    unblendedCost: text("unblended_cost"),

    amortizedCost: text("amortized_cost"),

    currency: varchar("currency", {
      length: 10,
    })
      .notNull()
      .default("USD"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    accountIdx: index(
      "cost_records_account_idx",
    ).on(table.awsAccountId),

    dateIdx: index("cost_records_date_idx").on(
      table.date,
    ),

    accountDateIdx: index(
      "cost_records_account_date_idx",
    ).on(table.awsAccountId, table.date),

    serviceIdx: index(
      "cost_records_service_idx",
    ).on(table.service),

    regionIdx: index(
      "cost_records_region_idx",
    ).on(table.region),
  }),
);

/**
 * Audit Logs
 */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id),

    userId: uuid("user_id").references(
      () => users.id,
    ),

    action: varchar("action", {
      length: 100,
    }).notNull(),

    resourceType: varchar("resource_type", {
      length: 100,
    }),

    resourceId: varchar("resource_id", {
      length: 255,
    }),

    oldValue: jsonb("old_value"),

    newValue: jsonb("new_value"),

    ipAddress: varchar("ip_address", {
      length: 45,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    organizationIdx: index(
      "audit_logs_organization_idx",
    ).on(table.organizationId),

    userIdx: index("audit_logs_user_idx").on(
      table.userId,
    ),

    actionIdx: index("audit_logs_action_idx").on(
      table.action,
    ),

    createdAtIdx: index(
      "audit_logs_created_at_idx",
    ).on(table.createdAt),

    resourceIdx: index(
      "audit_logs_resource_idx",
    ).on(table.resourceType, table.resourceId),
  }),
);

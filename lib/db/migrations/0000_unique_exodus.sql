CREATE TABLE "assessment_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_id" uuid NOT NULL,
	"control_id" uuid NOT NULL,
	"aws_resource_id" uuid,
	"status" varchar(30) NOT NULL,
	"actual_value" text,
	"expected_value" text,
	"details" jsonb,
	"evaluated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "assessments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"aws_account_id" uuid NOT NULL,
	"name" varchar(255) NOT NULL,
	"type" varchar(50) NOT NULL,
	"status" varchar(30) DEFAULT 'QUEUED' NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"score" integer,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"user_id" uuid,
	"action" varchar(100) NOT NULL,
	"resource_type" varchar(100),
	"resource_id" varchar(255),
	"old_value" jsonb,
	"new_value" jsonb,
	"ip_address" varchar(45),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "aws_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"account_id" varchar(12) NOT NULL,
	"name" varchar(255) NOT NULL,
	"environment" varchar(30) NOT NULL,
	"status" varchar(30) DEFAULT 'PENDING' NOT NULL,
	"role_arn" varchar(2048) NOT NULL,
	"external_id" varchar(255),
	"default_region" varchar(50),
	"last_connected_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "aws_resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aws_account_id" uuid NOT NULL,
	"region" varchar(50) NOT NULL,
	"service" varchar(100) NOT NULL,
	"resource_type" varchar(150) NOT NULL,
	"resource_id" varchar(500) NOT NULL,
	"resource_arn" varchar(2048),
	"resource_name" varchar(500),
	"metadata" jsonb,
	"last_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "aws_scans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aws_account_id" uuid NOT NULL,
	"scan_type" varchar(50) NOT NULL,
	"status" varchar(30) DEFAULT 'QUEUED' NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"resources_discovered" integer DEFAULT 0,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "controls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"control_code" varchar(100) NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"category" varchar(100) NOT NULL,
	"service" varchar(100),
	"severity" varchar(30) NOT NULL,
	"framework" varchar(100),
	"remediation" text,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "controls_control_code_unique" UNIQUE("control_code")
);
--> statement-breakpoint
CREATE TABLE "cost_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aws_account_id" uuid NOT NULL,
	"date" date NOT NULL,
	"service" varchar(150) NOT NULL,
	"region" varchar(50),
	"usage_amount" text,
	"usage_unit" varchar(50),
	"unblended_cost" text,
	"amortized_cost" text,
	"currency" varchar(10) DEFAULT 'USD' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finding_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"finding_id" uuid NOT NULL,
	"old_status" varchar(30),
	"new_status" varchar(30) NOT NULL,
	"changed_by" uuid,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "findings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"aws_account_id" uuid NOT NULL,
	"assessment_id" uuid,
	"control_id" uuid,
	"aws_resource_id" uuid,
	"title" varchar(500) NOT NULL,
	"description" text,
	"severity" varchar(30) NOT NULL,
	"status" varchar(30) DEFAULT 'OPEN' NOT NULL,
	"first_detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	"assigned_to" uuid,
	"resolution_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"slug" varchar(100) NOT NULL,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organizations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"description" text,
	CONSTRAINT "permissions_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roles_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"email" varchar(320) NOT NULL,
	"name" varchar(255) NOT NULL,
	"identity_provider" varchar(50) DEFAULT 'MICROSOFT_ENTRA_ID' NOT NULL,
	"identity_subject" varchar(255) NOT NULL,
	"status" varchar(30) DEFAULT 'ACTIVE' NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assessment_results" ADD CONSTRAINT "assessment_results_assessment_id_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_results" ADD CONSTRAINT "assessment_results_control_id_controls_id_fk" FOREIGN KEY ("control_id") REFERENCES "public"."controls"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_results" ADD CONSTRAINT "assessment_results_aws_resource_id_aws_resources_id_fk" FOREIGN KEY ("aws_resource_id") REFERENCES "public"."aws_resources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_aws_account_id_aws_accounts_id_fk" FOREIGN KEY ("aws_account_id") REFERENCES "public"."aws_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aws_accounts" ADD CONSTRAINT "aws_accounts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aws_resources" ADD CONSTRAINT "aws_resources_aws_account_id_aws_accounts_id_fk" FOREIGN KEY ("aws_account_id") REFERENCES "public"."aws_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aws_scans" ADD CONSTRAINT "aws_scans_aws_account_id_aws_accounts_id_fk" FOREIGN KEY ("aws_account_id") REFERENCES "public"."aws_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cost_records" ADD CONSTRAINT "cost_records_aws_account_id_aws_accounts_id_fk" FOREIGN KEY ("aws_account_id") REFERENCES "public"."aws_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finding_history" ADD CONSTRAINT "finding_history_finding_id_findings_id_fk" FOREIGN KEY ("finding_id") REFERENCES "public"."findings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finding_history" ADD CONSTRAINT "finding_history_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_aws_account_id_aws_accounts_id_fk" FOREIGN KEY ("aws_account_id") REFERENCES "public"."aws_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_assessment_id_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."assessments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_control_id_controls_id_fk" FOREIGN KEY ("control_id") REFERENCES "public"."controls"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_aws_resource_id_aws_resources_id_fk" FOREIGN KEY ("aws_resource_id") REFERENCES "public"."aws_resources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assessment_results_assessment_idx" ON "assessment_results" USING btree ("assessment_id");--> statement-breakpoint
CREATE INDEX "assessment_results_control_idx" ON "assessment_results" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "assessment_results_resource_idx" ON "assessment_results" USING btree ("aws_resource_id");--> statement-breakpoint
CREATE INDEX "assessment_results_status_idx" ON "assessment_results" USING btree ("status");--> statement-breakpoint
CREATE INDEX "assessments_organization_idx" ON "assessments" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "assessments_account_idx" ON "assessments" USING btree ("aws_account_id");--> statement-breakpoint
CREATE INDEX "assessments_status_idx" ON "assessments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "assessments_created_at_idx" ON "assessments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_organization_idx" ON "audit_logs" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "audit_logs_user_idx" ON "audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_resource_idx" ON "audit_logs" USING btree ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "aws_accounts_organization_idx" ON "aws_accounts" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "aws_accounts_account_id_idx" ON "aws_accounts" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "aws_accounts_status_idx" ON "aws_accounts" USING btree ("status");--> statement-breakpoint
CREATE INDEX "aws_accounts_environment_idx" ON "aws_accounts" USING btree ("environment");--> statement-breakpoint
CREATE INDEX "aws_resources_account_idx" ON "aws_resources" USING btree ("aws_account_id");--> statement-breakpoint
CREATE INDEX "aws_resources_resource_idx" ON "aws_resources" USING btree ("resource_id");--> statement-breakpoint
CREATE INDEX "aws_resources_arn_idx" ON "aws_resources" USING btree ("resource_arn");--> statement-breakpoint
CREATE INDEX "aws_resources_service_region_idx" ON "aws_resources" USING btree ("service","region");--> statement-breakpoint
CREATE INDEX "aws_resources_last_seen_idx" ON "aws_resources" USING btree ("last_seen_at");--> statement-breakpoint
CREATE INDEX "aws_scans_account_idx" ON "aws_scans" USING btree ("aws_account_id");--> statement-breakpoint
CREATE INDEX "aws_scans_status_idx" ON "aws_scans" USING btree ("status");--> statement-breakpoint
CREATE INDEX "aws_scans_created_at_idx" ON "aws_scans" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "controls_category_idx" ON "controls" USING btree ("category");--> statement-breakpoint
CREATE INDEX "controls_service_idx" ON "controls" USING btree ("service");--> statement-breakpoint
CREATE INDEX "controls_severity_idx" ON "controls" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "controls_enabled_idx" ON "controls" USING btree ("enabled");--> statement-breakpoint
CREATE INDEX "cost_records_account_idx" ON "cost_records" USING btree ("aws_account_id");--> statement-breakpoint
CREATE INDEX "cost_records_date_idx" ON "cost_records" USING btree ("date");--> statement-breakpoint
CREATE INDEX "cost_records_account_date_idx" ON "cost_records" USING btree ("aws_account_id","date");--> statement-breakpoint
CREATE INDEX "cost_records_service_idx" ON "cost_records" USING btree ("service");--> statement-breakpoint
CREATE INDEX "cost_records_region_idx" ON "cost_records" USING btree ("region");--> statement-breakpoint
CREATE INDEX "finding_history_finding_idx" ON "finding_history" USING btree ("finding_id");--> statement-breakpoint
CREATE INDEX "finding_history_changed_by_idx" ON "finding_history" USING btree ("changed_by");--> statement-breakpoint
CREATE INDEX "finding_history_created_at_idx" ON "finding_history" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "findings_organization_idx" ON "findings" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "findings_account_idx" ON "findings" USING btree ("aws_account_id");--> statement-breakpoint
CREATE INDEX "findings_assessment_idx" ON "findings" USING btree ("assessment_id");--> statement-breakpoint
CREATE INDEX "findings_control_idx" ON "findings" USING btree ("control_id");--> statement-breakpoint
CREATE INDEX "findings_resource_idx" ON "findings" USING btree ("aws_resource_id");--> statement-breakpoint
CREATE INDEX "findings_status_idx" ON "findings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "findings_severity_idx" ON "findings" USING btree ("severity");--> statement-breakpoint
CREATE INDEX "findings_assigned_to_idx" ON "findings" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "findings_last_detected_idx" ON "findings" USING btree ("last_detected_at");--> statement-breakpoint
CREATE INDEX "organizations_status_idx" ON "organizations" USING btree ("status");--> statement-breakpoint
CREATE INDEX "role_permissions_permission_idx" ON "role_permissions" USING btree ("permission_id");--> statement-breakpoint
CREATE INDEX "users_organization_idx" ON "users" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role_id");--> statement-breakpoint
CREATE INDEX "users_identity_idx" ON "users" USING btree ("identity_provider","identity_subject");--> statement-breakpoint
CREATE INDEX "users_status_idx" ON "users" USING btree ("status");
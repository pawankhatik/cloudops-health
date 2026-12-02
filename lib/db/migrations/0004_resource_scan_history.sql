CREATE TABLE "aws_resource_scan_history" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "aws_resource_id" uuid NOT NULL,
  "scan_id" uuid NOT NULL,
  "resource_arn" text,
  "resource_name" text,
  "metadata" jsonb,
  "discovered_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "aws_resource_scan_history_resource_scan_unique"
    UNIQUE ("aws_resource_id", "scan_id"),
  CONSTRAINT "aws_resource_scan_history_resource_fk"
    FOREIGN KEY ("aws_resource_id")
    REFERENCES "public"."aws_resources"("id")
    ON DELETE cascade ON UPDATE no action,
  CONSTRAINT "aws_resource_scan_history_scan_fk"
    FOREIGN KEY ("scan_id")
    REFERENCES "public"."aws_scans"("id")
    ON DELETE cascade ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX "aws_resource_scan_history_resource_idx"
  ON "aws_resource_scan_history" USING btree ("aws_resource_id");
--> statement-breakpoint
CREATE INDEX "aws_resource_scan_history_scan_idx"
  ON "aws_resource_scan_history" USING btree ("scan_id");

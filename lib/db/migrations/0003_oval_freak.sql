ALTER TABLE "aws_resources" ADD COLUMN "scan_id" uuid;--> statement-breakpoint
ALTER TABLE "aws_resources" ADD CONSTRAINT "aws_resources_scan_id_aws_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."aws_scans"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aws_resources_scan_idx" ON "aws_resources" USING btree ("scan_id");
import "server-only";

import { z } from "zod";

export const createAwsAccountSchema = z.object({
  accountId: z
    .string()
    .regex(/^\d{12}$/, "AWS account ID must contain exactly 12 digits"),

  name: z
    .string()
    .trim()
    .min(1, "Account name is required")
    .max(255, "Account name must be 255 characters or less"),

  environment: z
    .string()
    .trim()
    .min(1, "Environment is required")
    .max(30, "Environment must be 30 characters or less"),

  roleArn: z
    .string()
    .trim()
    .min(1, "Role ARN is required")
    .max(2048, "Role ARN is too long"),

  externalId: z
    .string()
    .trim()
    .max(255, "External ID must be 255 characters or less")
    .optional(),

  defaultRegion: z
    .string()
    .trim()
    .max(50, "Region must be 50 characters or less")
    .optional(),
});

export type CreateAwsAccountInput = z.infer<
  typeof createAwsAccountSchema
>;

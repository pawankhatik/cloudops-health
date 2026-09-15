import "server-only";

import { z } from "zod";

export const createAwsAccountSchema = z.object({
  accountId: z
    .string()
    .regex(
      /^\d{12}$/,
      "AWS account ID must contain exactly 12 digits",
    ),

  name: z
    .string()
    .trim()
    .min(1, "Account name is required")
    .max(
      255,
      "Account name must be 255 characters or less",
    ),

  environment: z.enum(
    ["DEV", "TEST", "STAGING", "PROD"],
    {
      message:
        "Environment must be DEV, TEST, STAGING, or PROD",
    },
  ),

  roleArn: z
    .string()
    .trim()
    .regex(
      /^arn:aws:iam::\d{12}:role\/[A-Za-z0-9+=,.@_-]+$/,
      "Role ARN must be a valid AWS IAM role ARN",
    ),

  externalId: z
    .string()
    .trim()
    .max(
      255,
      "External ID must be 255 characters or less",
    )
    .optional(),

  defaultRegion: z
    .string()
    .trim()
    .regex(
      /^[a-z]{2}(?:-gov)?-[a-z]+-\d$/,
      "Default region must be a valid AWS region format",
    )
    .optional(),
});

export type CreateAwsAccountInput = z.infer<
  typeof createAwsAccountSchema
>;


import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { sql } from "@/lib/db";

type AwsAccountRow = {
  id: string;
  accountId: string;
  name: string;
  environment: string;
  defaultRegion: string | null;
  roleArn: string;
  externalId: string | null;
};

const ARN_PATTERN = /^arn:aws:iam::\d{12}:role\/.+$/;
const AWS_ACCOUNT_ID_PATTERN = /^\d{12}$/;

const VALID_ENVIRONMENTS = [
  "DEV",
  "TEST",
  "STAGE",
  "PROD",
] as const;

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const user = await requirePermission(
      PERMISSIONS.AWS_ACCOUNT_VIEW,
    );

    const { id } = await context.params;

    const accounts = await sql<AwsAccountRow[]>`
      SELECT
        id,
        account_id AS "accountId",
        name,
        environment,
        default_region AS "defaultRegion",
        role_arn AS "roleArn",
        external_id AS "externalId"
      FROM aws_accounts
      WHERE id = ${id}
        AND organization_id = ${user.organizationId}
      LIMIT 1
    `;

    const account = accounts[0];

    if (!account) {
      return NextResponse.json(
        {
          error: "AWS account not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      account,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHENTICATED") {
        return NextResponse.json(
          {
            error: "Authentication required",
          },
          { status: 401 },
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          {
            error: "Forbidden",
          },
          { status: 403 },
        );
      }
    }

    console.error("Failed to fetch AWS account", error);

    return NextResponse.json(
      {
        error: "Failed to fetch AWS account",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const user = await requirePermission(
      PERMISSIONS.AWS_ACCOUNT_MANAGE,
    );

    const { id } = await context.params;

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const accountId =
      typeof body.accountId === "string"
        ? body.accountId.trim()
        : "";

    const environment =
      typeof body.environment === "string"
        ? body.environment.trim().toUpperCase()
        : "";

    const defaultRegion =
      typeof body.defaultRegion === "string"
        ? body.defaultRegion.trim()
        : "";

    const roleArn =
      typeof body.roleArn === "string"
        ? body.roleArn.trim()
        : "";

    const externalId =
      typeof body.externalId === "string"
        ? body.externalId.trim()
        : "";

    if (!name) {
      return NextResponse.json(
        {
          error: "Account name is required",
        },
        { status: 400 },
      );
    }

    if (!AWS_ACCOUNT_ID_PATTERN.test(accountId)) {
      return NextResponse.json(
        {
          error: "AWS account ID must contain exactly 12 digits",
        },
        { status: 400 },
      );
    }

    if (
      !VALID_ENVIRONMENTS.includes(
        environment as (typeof VALID_ENVIRONMENTS)[number],
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Environment must be DEV, TEST, STAGE, or PROD",
        },
        { status: 400 },
      );
    }

    if (!defaultRegion) {
      return NextResponse.json(
        {
          error: "Default region is required",
        },
        { status: 400 },
      );
    }

    if (!ARN_PATTERN.test(roleArn)) {
      return NextResponse.json(
        {
          error:
            "Role ARN must be a valid AWS IAM role ARN",
        },
        { status: 400 },
      );
    }

    const existingAccounts = await sql<AwsAccountRow[]>`
      SELECT
        id,
        account_id AS "accountId",
        name,
        environment,
        default_region AS "defaultRegion",
        role_arn AS "roleArn",
        external_id AS "externalId"
      FROM aws_accounts
      WHERE id = ${id}
        AND organization_id = ${user.organizationId}
      LIMIT 1
    `;

    const existingAccount = existingAccounts[0];

    if (!existingAccount) {
      return NextResponse.json(
        {
          error: "AWS account not found",
        },
        { status: 404 },
      );
    }

    const duplicateAccounts = await sql<{ id: string }[]>`
      SELECT id
      FROM aws_accounts
      WHERE organization_id = ${user.organizationId}
        AND account_id = ${accountId}
        AND id <> ${id}
      LIMIT 1
    `;

    if (duplicateAccounts.length > 0) {
      return NextResponse.json(
        {
          error:
            "This AWS account is already connected to your organization",
        },
        { status: 409 },
      );
    }

    const updatedAccounts = await sql<AwsAccountRow[]>`
      UPDATE aws_accounts
      SET
        account_id = ${accountId},
        name = ${name},
        environment = ${environment},
        default_region = ${defaultRegion},
        role_arn = ${roleArn},
        external_id = ${externalId || null},
        status = 'PENDING',
        last_connected_at = NULL,
        updated_at = NOW()
      WHERE id = ${id}
        AND organization_id = ${user.organizationId}
      RETURNING
        id,
        account_id AS "accountId",
        name,
        environment,
        default_region AS "defaultRegion",
        role_arn AS "roleArn",
        external_id AS "externalId"
    `;

    const account = updatedAccounts[0];

    return NextResponse.json({
      success: true,
      account,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHENTICATED") {
        return NextResponse.json(
          {
            error: "Authentication required",
          },
          { status: 401 },
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          {
            error: "Forbidden",
          },
          { status: 403 },
        );
      }
    }

    console.error("Failed to update AWS account", error);

    return NextResponse.json(
      {
        error: "Failed to update AWS account",
      },
      { status: 500 },
    );
  }
}

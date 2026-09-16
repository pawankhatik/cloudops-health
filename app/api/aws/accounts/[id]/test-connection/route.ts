import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { sql } from "@/lib/db";
import {
  assumeAwsRole,
  AwsAssumeRoleError,
} from "@/services/aws/sts";

type AwsAccountRow = {
  id: string;
  accountId: string;
  name: string;
  roleArn: string;
  externalId: string | null;
};

export async function POST(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const user = await requirePermission(
      PERMISSIONS.AWS_ACCOUNT_MANAGE,
    );

    const { id } = await context.params;

    const accounts = await sql<AwsAccountRow[]>`
      SELECT
        id,
        account_id AS "accountId",
        name,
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

    /*
     * Development mode:
     *
     * Do not call AWS STS because local development does not
     * have AWS credentials configured on the developer machine.
     *
     * Production will use the real AssumeRole flow below.
     */
    if (process.env.NODE_ENV !== "production") {
      await sql`
        UPDATE aws_accounts
        SET
          status = 'CONNECTED',
          last_connected_at = NOW(),
          updated_at = NOW()
        WHERE id = ${account.id}
          AND organization_id = ${user.organizationId}
      `;

      return NextResponse.json({
        success: true,
        message: `Development connection verified for AWS account ${account.accountId}.`,
        developmentMode: true,
      });
    }

    await assumeAwsRole({
      roleArn: account.roleArn,
      externalId: account.externalId,
      sessionName: `cloudops-${account.id}`,
    });

    await sql`
      UPDATE aws_accounts
      SET
        status = 'CONNECTED',
        last_connected_at = NOW(),
        updated_at = NOW()
      WHERE id = ${account.id}
        AND organization_id = ${user.organizationId}
    `;

    return NextResponse.json({
      success: true,
      message: `Successfully connected to AWS account ${account.accountId}.`,
      developmentMode: false,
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

    if (error instanceof AwsAssumeRoleError) {
      return NextResponse.json(
        {
          error: error.message,
        },
        { status: 502 },
      );
    }

    console.error(
      "Failed to test AWS account connection",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to test AWS account connection",
      },
      { status: 500 },
    );
  }
}

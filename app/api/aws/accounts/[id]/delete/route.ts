import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { sql } from "@/lib/db";

export async function DELETE(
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

    const accounts = await sql<
      {
        id: string;
        accountId: string;
        name: string;
      }[]
    >`
      SELECT
        id,
        account_id AS "accountId",
        name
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

    await sql.begin(async (transaction) => {
      await transaction`
        DELETE FROM aws_resources
        WHERE aws_account_id = ${account.id}
      `;

      await transaction`
        DELETE FROM aws_scans
        WHERE aws_account_id = ${account.id}
      `;

      await transaction`
        DELETE FROM aws_accounts
        WHERE id = ${account.id}
          AND organization_id = ${user.organizationId}
      `;
    });

    return NextResponse.json({
      success: true,
      message: `AWS account ${account.name} (${account.accountId}) was deleted.`,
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

    console.error("Failed to delete AWS account", error);

    return NextResponse.json(
      {
        error: "Failed to delete AWS account",
      },
      { status: 500 },
    );
  }
}

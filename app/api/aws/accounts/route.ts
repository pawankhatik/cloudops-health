
import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { createAwsAccountSchema } from "@/lib/validation/aws/accounts";
import {
  AwsAccountAlreadyExistsError,
  createAwsAccount,
  listAwsAccounts,
} from "@/services/aws/accounts";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.AWS_ACCOUNT_VIEW,
    );

    const accounts = await listAwsAccounts(
      user.organizationId,
    );

    return NextResponse.json({
      accounts,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHENTICATED") {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 },
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { error: "Forbidden" },
          { status: 403 },
        );
      }
    }

    console.error(
      "Failed to list AWS accounts",
      error,
    );

    return NextResponse.json(
      { error: "Failed to retrieve AWS accounts" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(
      PERMISSIONS.AWS_ACCOUNT_MANAGE,
    );

    const body = await request.json();

    const result =
      createAwsAccountSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: result.error.flatten()
            .fieldErrors,
        },
        { status: 400 },
      );
    }

    const account = await createAwsAccount({
      organizationId: user.organizationId,
      ...result.data,
    });

    return NextResponse.json(
      { account },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHENTICATED") {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 },
        );
      }

      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { error: "Forbidden" },
          { status: 403 },
        );
      }
    }

    if (error instanceof AwsAccountAlreadyExistsError) {
      return NextResponse.json(
        {
          error: error.message,
        },
        { status: 409 },
      );
    }

    console.error(
      "Failed to create AWS account",
      error,
    );

    return NextResponse.json(
      { error: "Failed to create AWS account" },
      { status: 500 },
    );
  }
}



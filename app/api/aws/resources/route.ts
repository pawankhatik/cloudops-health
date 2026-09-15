import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsResources } from "@/services/aws/resources";

export async function GET(request: Request) {
  try {
    const user = await requirePermission(
      PERMISSIONS.RESOURCE_VIEW,
    );

    const { searchParams } = new URL(request.url);
    const awsAccountId =
      searchParams.get("awsAccountId") ?? undefined;

    const resources = await listAwsResources(
      user.organizationId,
      awsAccountId,
    );

    return NextResponse.json({
      resources,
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

    console.error(
      "Failed to list AWS resources",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to list AWS resources",
      },
      { status: 500 },
    );
  }
}

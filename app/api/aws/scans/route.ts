import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import {
  createAwsScan,
  listAwsScans,
} from "@/services/aws/scans";
import { runAwsScan } from "@/services/aws/scan-runner";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.RESOURCE_VIEW,
    );

    const scans = await listAwsScans(
      user.organizationId,
    );

    return NextResponse.json({
      scans,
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
      "Failed to list AWS scans",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to list AWS scans",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(
      PERMISSIONS.ASSESSMENT_RUN,
    );

    const body = await request.json();

    const awsAccountId = body?.awsAccountId;
    const scanType = body?.scanType;

    if (
      typeof awsAccountId !== "string" ||
      !awsAccountId.trim()
    ) {
      return NextResponse.json(
        {
          error: "AWS account is required",
        },
        { status: 400 },
      );
    }

    if (
      typeof scanType !== "string" ||
      !scanType.trim()
    ) {
      return NextResponse.json(
        {
          error: "Scan type is required",
        },
        { status: 400 },
      );
    }

    const scan = await createAwsScan(
      user.organizationId,
      awsAccountId,
      scanType.trim(),
    );

    void runAwsScan(
      user.organizationId,
      scan.id,
      awsAccountId,
    ).catch((error) => {
      console.error(
        "AWS scan execution failed",
        error,
      );
    });

    return NextResponse.json(
      {
        scan,
      },
      { status: 201 },
    );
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

      if (error.message === "AWS account not found") {
        return NextResponse.json(
          {
            error: error.message,
          },
          { status: 404 },
        );
      }
    }

    console.error(
      "Failed to create AWS scan",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to create AWS scan",
      },
      { status: 500 },
    );
  }
}

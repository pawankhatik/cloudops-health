import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAssessments } from "@/services/assessments/assessments";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.ASSESSMENT_VIEW,
    );

    const assessments = await listAssessments(
      user.organizationId,
    );

    return NextResponse.json({
      assessments,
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
      "Failed to list assessments",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to list assessments",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getReportSummary } from "@/services/reports/reports";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.REPORT_VIEW,
    );

    const summary = await getReportSummary(
      user.organizationId,
    );

    return NextResponse.json({
      summary,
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
      "Failed to generate report summary",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to generate report summary",
      },
      { status: 500 },
    );
  }
}

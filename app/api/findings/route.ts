import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listFindings } from "@/services/findings/findings";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.FINDING_VIEW,
    );

    const findings = await listFindings(
      user.organizationId,
    );

    return NextResponse.json({
      findings,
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
      "Failed to list findings",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to list findings",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listCostRecords } from "@/services/costs/costs";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.COST_VIEW,
    );

    const costs = await listCostRecords(
      user.organizationId,
    );

    return NextResponse.json({
      costs,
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
      "Failed to list cost records",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to list cost records",
      },
      { status: 500 },
    );
  }
}

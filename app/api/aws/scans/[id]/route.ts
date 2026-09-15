import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import {
  completeAwsScan,
  failAwsScan,
  startAwsScan,
} from "@/services/aws/scans";

type ScanAction =
  | "START"
  | "COMPLETE"
  | "FAIL";

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const user = await requirePermission(
      PERMISSIONS.ASSESSMENT_RUN,
    );

    const { id } = await context.params;

    const body = await request.json();

    const action = body?.action as ScanAction;

    if (
      action !== "START" &&
      action !== "COMPLETE" &&
      action !== "FAIL"
    ) {
      return NextResponse.json(
        {
          error:
            "Action must be START, COMPLETE, or FAIL",
        },
        { status: 400 },
      );
    }

    if (action === "START") {
      await startAwsScan(
        user.organizationId,
        id,
      );
    }

    if (action === "COMPLETE") {
      const resourcesDiscovered =
        body?.resourcesDiscovered;

      if (
        typeof resourcesDiscovered !== "number" ||
        !Number.isInteger(resourcesDiscovered) ||
        resourcesDiscovered < 0
      ) {
        return NextResponse.json(
          {
            error:
              "resourcesDiscovered must be a non-negative integer",
          },
          { status: 400 },
        );
      }

      await completeAwsScan(
        user.organizationId,
        id,
        resourcesDiscovered,
      );
    }

    if (action === "FAIL") {
      const errorMessage = body?.errorMessage;

      if (
        typeof errorMessage !== "string" ||
        !errorMessage.trim()
      ) {
        return NextResponse.json(
          {
            error: "errorMessage is required",
          },
          { status: 400 },
        );
      }

      await failAwsScan(
        user.organizationId,
        id,
        errorMessage.trim(),
      );
    }

    return NextResponse.json({
      success: true,
      scanId: id,
      action,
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

      if (
        error.message.startsWith(
          "AWS scan was not found",
        )
      ) {
        return NextResponse.json(
          {
            error: error.message,
          },
          { status: 404 },
        );
      }
    }

    console.error(
      "Failed to update AWS scan",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to update AWS scan",
      },
      { status: 500 },
    );
  }
}

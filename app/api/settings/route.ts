import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getOrganizationSettings } from "@/services/settings/settings";
import { updateUserProfile } from "@/services/users/users";

export async function GET() {
  try {
    const user = await requirePermission(
      PERMISSIONS.SETTINGS_VIEW,
    );

    const settings = await getOrganizationSettings(
      user.organizationId,
    );

    if (!settings) {
      return NextResponse.json(
        {
          error: "Organization settings not found",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      settings,
      environment:
        process.env.NODE_ENV === "production"
          ? "PRODUCTION"
          : "DEVELOPMENT",
      authentication:
        process.env.NODE_ENV === "production"
          ? "Microsoft Entra ID"
          : "Development Authentication",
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
      "Failed to load organization settings",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to load organization settings",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requirePermission(
      PERMISSIONS.DASHBOARD_VIEW,
    );

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    if (!name) {
      return NextResponse.json(
        {
          error: "Name is required",
        },
        { status: 400 },
      );
    }

    if (name.length > 255) {
      return NextResponse.json(
        {
          error: "Name must be 255 characters or fewer",
        },
        { status: 400 },
      );
    }

    const updatedUser = await updateUserProfile(
      user.id,
      name,
    );

    return NextResponse.json({
      user: updatedUser,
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
      "Failed to update user profile",
      error,
    );

    return NextResponse.json(
      {
        error: "Failed to update profile",
      },
      { status: 500 },
    );
  }
}

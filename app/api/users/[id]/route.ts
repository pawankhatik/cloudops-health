import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";

import {
  getOrganizationUser,
  updateOrganizationUser,
  USER_ROLES,
  USER_STATUSES,
} from "@/services/users/users";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
) {
  try {
    const user = await requirePermission(
      PERMISSIONS.USER_VIEW,
    );

    const { id } = await context.params;

    const organizationUser = await getOrganizationUser(
      user.organizationId,
      id,
    );

    if (!organizationUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      user: organizationUser,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "UNAUTHENTICATED"
    ) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "FORBIDDEN"
    ) {
      return NextResponse.json(
        {
          error:
            "You do not have permission to view users",
        },
        { status: 403 },
      );
    }

    console.error(
      "GET /api/users/[id] failed:",
      error,
    );

    return NextResponse.json(
      { error: "Failed to load user" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext,
) {
  try {
    const currentUser = await requirePermission(
      PERMISSIONS.USER_MANAGE,
    );

    const { id } = await context.params;

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const role =
      typeof body.role === "string"
        ? body.role.trim()
        : "";

    const status =
      typeof body.status === "string"
        ? body.status.trim()
        : "";

    if (!name || !role || !status) {
      return NextResponse.json(
        {
          error:
            "Name, role, and status are required",
        },
        { status: 400 },
      );
    }

    if (name.length > 255) {
      return NextResponse.json(
        {
          error:
            "Name must be 255 characters or fewer",
        },
        { status: 400 },
      );
    }

    if (
      !USER_ROLES.includes(
        role as (typeof USER_ROLES)[number],
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid user role",
        },
        { status: 400 },
      );
    }

    if (
      !USER_STATUSES.includes(
        status as (typeof USER_STATUSES)[number],
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid user status",
        },
        { status: 400 },
      );
    }

    if (id === currentUser.id) {
      const existingUser =
        await getOrganizationUser(
          currentUser.organizationId,
          id,
        );

      if (!existingUser) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 },
        );
      }

      if (
        role !== existingUser.role ||
        status !== existingUser.status
      ) {
        return NextResponse.json(
          {
            error:
              "You cannot change your own role or status",
          },
          { status: 400 },
        );
      }
    }

    const updatedUser =
      await updateOrganizationUser({
        organizationId:
          currentUser.organizationId,
        userId: id,
        name,
        role,
        status,
      });

    return NextResponse.json({
      user: updatedUser,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "UNAUTHENTICATED"
    ) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "FORBIDDEN"
    ) {
      return NextResponse.json(
        {
          error:
            "You do not have permission to manage users",
        },
        { status: 403 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "USER_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 },
      );
    }

    console.error(
      "PATCH /api/users/[id] failed:",
      error,
    );

    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  try {
    const currentUser = await requirePermission(
      PERMISSIONS.USER_MANAGE,
    );

    const { id } = await context.params;

    if (id === currentUser.id) {
      return NextResponse.json(
        {
          error:
            "You cannot deactivate your own account",
        },
        { status: 400 },
      );
    }

    const existingUser =
      await getOrganizationUser(
        currentUser.organizationId,
        id,
      );

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 },
      );
    }

    const updatedUser =
      await updateOrganizationUser({
        organizationId:
          currentUser.organizationId,
        userId: id,
        name: existingUser.name,
        role: existingUser.role,
        status: "INACTIVE",
      });

    return NextResponse.json({
      user: updatedUser,
      message: "User deactivated successfully",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "UNAUTHENTICATED"
    ) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "FORBIDDEN"
    ) {
      return NextResponse.json(
        {
          error:
            "You do not have permission to manage users",
        },
        { status: 403 },
      );
    }

    console.error(
      "DELETE /api/users/[id] failed:",
      error,
    );

    return NextResponse.json(
      { error: "Failed to deactivate user" },
      { status: 500 },
    );
  }
}

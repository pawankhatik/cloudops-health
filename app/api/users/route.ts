import { NextResponse } from "next/server";

import {
  createOrganizationUser,
  listOrganizationUsers,
} from "@/services/users/users";
import {
  getCurrentUser,
  requirePermission,
} from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";

export async function GET() {
  try {
    const user = await requirePermission(PERMISSIONS.USER_VIEW);

    const users = await listOrganizationUsers(user.organizationId);

    return NextResponse.json({ users });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "You do not have permission to view users" },
        { status: 403 },
      );
    }

    console.error("GET /api/users failed:", error);

    return NextResponse.json(
      { error: "Failed to load users" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(PERMISSIONS.USER_MANAGE);

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const role =
      typeof body.role === "string" ? body.role.trim() : "";

    const status =
      typeof body.status === "string"
        ? body.status.trim()
        : "ACTIVE";

    if (!name || !email || !role) {
      return NextResponse.json(
        {
          error: "Name, email, and role are required",
        },
        { status: 400 },
      );
    }

    if (!email.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required" },
        { status: 400 },
      );
    }

    const allowedStatuses = ["ACTIVE", "INACTIVE", "SUSPENDED"];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid user status" },
        { status: 400 },
      );
    }

    const createdUser = await createOrganizationUser({
      organizationId: user.organizationId,
      name,
      email,
      role,
      status,
    });

    return NextResponse.json(
      { user: createdUser },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "You do not have permission to manage users" },
        { status: 403 },
      );
    }

    console.error("POST /api/users failed:", error);

    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 },
    );
  }
}

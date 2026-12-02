import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getOrganizationSettings } from "@/services/settings/settings";
import EditProfile from "./edit-profile";

export default async function ProfilePage() {
  const user = await requirePermission(
    PERMISSIONS.DASHBOARD_VIEW,
  );

  const organization = await getOrganizationSettings(
    user.organizationId,
  );

  return (
    <main className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            View and manage your Infranoro account information.
          </p>
        </div>

        <EditProfile
          name={user.name}
        />
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Personal Information
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Information associated with your Infranoro account.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">
              Name
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {user.name || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Email
            </p>

            <p className="mt-1 break-all text-sm font-medium text-gray-900">
              {user.email || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Role
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {user.role}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              User ID
            </p>

            <p className="mt-1 break-all font-mono text-xs text-gray-700">
              {user.id}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Organization
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Organization associated with your account.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">
              Organization Name
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {organization?.name ?? "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Organization Slug
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {organization?.slug ?? "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Organization Status
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {organization?.status ?? "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Organization ID
            </p>

            <p className="mt-1 break-all font-mono text-xs text-gray-700">
              {user.organizationId}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Authentication
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Current authentication configuration.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">
              Authentication Provider
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {process.env.NODE_ENV === "production"
                ? "Microsoft Entra ID"
                : "Development Authentication"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Environment
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {process.env.NODE_ENV === "production"
                ? "PRODUCTION"
                : "DEVELOPMENT"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-gray-50 p-6">
        <p className="text-sm font-medium text-gray-900">
          Profile information
        </p>

        <p className="mt-1 text-sm text-gray-600">
          Your name can be updated from this page. Email,
          role, organization, and authentication identity are
          managed separately and cannot be changed here.
        </p>
      </div>
    </main>
  );
}

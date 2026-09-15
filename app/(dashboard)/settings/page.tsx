import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { getOrganizationSettings } from "@/services/settings/settings";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusClass(status: string) {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-800";

    case "INACTIVE":
      return "bg-gray-100 text-gray-800";

    case "SUSPENDED":
      return "bg-red-100 text-red-800";

    default:
      return "bg-gray-100 text-gray-800";
  }
}

export default async function SettingsPage() {
  const user = await requirePermission(
    PERMISSIONS.SETTINGS_VIEW,
  );

  const settings = await getOrganizationSettings(
    user.organizationId,
  );

  if (!settings) {
    return (
      <main className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">
            Settings
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Manage Infranoro organization settings.
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-red-600">
            Organization settings could not be found.
          </p>
        </div>
      </main>
    );
  }

  const environment =
    process.env.NODE_ENV === "production"
      ? "PRODUCTION"
      : "DEVELOPMENT";

  const authentication =
    process.env.NODE_ENV === "production"
      ? "Microsoft Entra ID"
      : "Development Authentication";

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Settings
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Organization and application configuration.
        </p>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Organization
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Current Infranoro organization configuration.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">
              Organization Name
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {settings.name}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Organization Slug
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {settings.slug}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Status
            </p>

            <span
              className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                settings.status,
              )}`}
            >
              {settings.status}
            </span>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Organization ID
            </p>

            <p className="mt-1 break-all font-mono text-xs text-gray-700">
              {settings.id}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Created
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {formatDate(settings.createdAt)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Last Updated
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {formatDate(settings.updatedAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Application
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Current Infranoro application environment.
          </p>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">
              Environment
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {environment}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Authentication
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {authentication}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Current User
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {user.name}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {user.email}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Current Role
            </p>

            <p className="mt-1 text-sm font-medium text-gray-900">
              {user.role}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-gray-50 p-6">
        <p className="text-sm font-medium text-gray-900">
          Configuration changes
        </p>

        <p className="mt-1 text-sm text-gray-600">
          Editable organization settings will be added in a
          later version. Sensitive configuration such as
          database credentials and authentication secrets is
          never displayed here.
        </p>
      </div>
    </main>
  );
}

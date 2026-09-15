import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listOrganizationUsers } from "@/services/users/users";

function roleClass(role: string) {
  switch (role) {
    case "SUPER_ADMIN":
      return "bg-purple-100 text-purple-800";

    case "CLOUD_ADMIN":
      return "bg-blue-100 text-blue-800";

    case "DEVOPS_ENGINEER":
      return "bg-green-100 text-green-800";

    case "VIEWER":
      return "bg-gray-100 text-gray-800";

    default:
      return "bg-gray-100 text-gray-800";
  }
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

function formatDate(value: string | null) {
  if (!value) {
    return "Never";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function UsersPage() {
  const user = await requirePermission(
    PERMISSIONS.USER_VIEW,
  );

  const users = await listOrganizationUsers(
    user.organizationId,
  );

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Users & Roles
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Manage organization users and their Infranoro
          access roles.
        </p>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Organization Users
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {users.length} user
            {users.length === 1 ? "" : "s"}
          </p>
        </div>

        {users.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-gray-900">
              No users found
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Organization users will appear here after
              they are provisioned.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead>
                <tr className="text-left text-sm text-gray-500">
                  <th className="px-6 py-3 font-medium">
                    User
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Role
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Status
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Identity Provider
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Last Login
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {users.map((organizationUser) => (
                  <tr
                    key={organizationUser.id}
                    className="text-sm"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium">
                        {organizationUser.name}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        {organizationUser.email}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${roleClass(
                          organizationUser.role,
                        )}`}
                      >
                        {organizationUser.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                          organizationUser.status,
                        )}`}
                      >
                        {organizationUser.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {organizationUser.identityProvider}
                    </td>

                    <td className="px-6 py-4">
                      {formatDate(
                        organizationUser.lastLoginAt,
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {formatDate(
                        organizationUser.createdAt,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

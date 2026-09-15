import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listComplianceControls } from "@/services/assessments/controls";

function severityClass(severity: string) {
  switch (severity) {
    case "CRITICAL":
      return "bg-red-100 text-red-800";

    case "HIGH":
      return "bg-orange-100 text-orange-800";

    case "MEDIUM":
      return "bg-yellow-100 text-yellow-800";

    case "LOW":
      return "bg-blue-100 text-blue-800";

    default:
      return "bg-gray-100 text-gray-800";
  }
}

function enabledClass(enabled: boolean) {
  return enabled
    ? "bg-green-100 text-green-800"
    : "bg-gray-100 text-gray-800";
}

export default async function CompliancePage() {
  await requirePermission(PERMISSIONS.ASSESSMENT_VIEW);

  const controls = await listComplianceControls();

  const enabledControls = controls.filter(
    (control) => control.enabled,
  ).length;

  const disabledControls =
    controls.length - enabledControls;

  const criticalControls = controls.filter(
    (control) => control.severity === "CRITICAL",
  ).length;

  const frameworks = new Set(
    controls
      .map((control) => control.framework)
      .filter(Boolean),
  ).size;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Compliance
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Security and compliance controls used by Infranoro
          assessments.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Total Controls
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {controls.length}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Enabled
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {enabledControls}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Critical
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {criticalControls}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Frameworks
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {frameworks}
          </p>

          {disabledControls > 0 && (
            <p className="mt-1 text-xs text-gray-500">
              {disabledControls} disabled
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Control Catalog
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {controls.length} compliance control
            {controls.length === 1 ? "" : "s"} configured.
          </p>
        </div>

        {controls.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-gray-900">
              No compliance controls configured
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Controls will appear here when the Infranoro
              control catalog is populated.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead>
                <tr className="text-left text-sm text-gray-500">
                  <th className="px-6 py-3 font-medium">
                    Control
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Category
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Service
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Severity
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Framework
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {controls.map((control) => (
                  <tr
                    key={control.id}
                    className="text-sm"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium">
                        {control.name}
                      </div>

                      <div className="mt-1 font-mono text-xs text-gray-500">
                        {control.controlCode}
                      </div>

                      {control.description && (
                        <div className="mt-2 max-w-md text-xs text-gray-500">
                          {control.description}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {control.category}
                    </td>

                    <td className="px-6 py-4">
                      {control.service ?? "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${severityClass(
                          control.severity,
                        )}`}
                      >
                        {control.severity}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {control.framework ?? "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${enabledClass(
                          control.enabled,
                        )}`}
                      >
                        {control.enabled
                          ? "ENABLED"
                          : "DISABLED"}
                      </span>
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

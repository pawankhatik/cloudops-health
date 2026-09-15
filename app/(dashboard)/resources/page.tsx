import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsResources } from "@/services/aws/resources";

function ServiceIcon({ service }: { service: string }) {
  const normalized = service.toLowerCase();

  if (normalized.includes("ec2")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <rect x="5" y="5" width="14" height="14" rx="2" />
          <path d="M9 9h6v6H9z" />
          <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M19 9h3M2 15h3M19 15h3" />
        </svg>
      </div>
    );
  }

  if (normalized.includes("s3")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M7 4h10l2 4H5l2-4Z" />
          <path d="M5 8h14l-1 12H6L5 8Z" />
          <path d="M9 12h6" />
        </svg>
      </div>
    );
  }

  if (normalized.includes("rds")) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
          <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 3 20 7v10l-8 4-8-4V7l8-4Z" />
        <path d="m4 7 8 4 8-4" />
        <path d="M12 11v10" />
      </svg>
    </div>
  );
}

export default async function ResourcesPage() {
  const user = await requirePermission(
    PERMISSIONS.RESOURCE_VIEW,
  );

  const resources = await listAwsResources(
    user.organizationId,
  );

  const accountCount = new Set(
    resources.map((resource) => resource.accountId),
  ).size;

  const serviceCount = new Set(
    resources.map((resource) => resource.service),
  ).size;

  const regionCount = new Set(
    resources.map((resource) => resource.region),
  ).size;

  return (
    <main className="space-y-8">
      {/* Page Header */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Infrastructure
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Cloud Resources
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Explore AWS resources discovered across the connected
          accounts managed by Infranoro.
        </p>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">
            Total Resources
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {resources.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Discovered resources
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">
            AWS Accounts
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-blue-600">
            {accountCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            With discovered resources
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">
            AWS Services
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-purple-600">
            {serviceCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Services represented
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">
            Regions
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
            {regionCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            AWS regions represented
          </p>
        </div>
      </div>

      {/* Resources */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Discovered Resources
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Inventory collected through Infranoro resource discovery.
            </p>
          </div>

          <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            {resources.length}{" "}
            {resources.length === 1 ? "resource" : "resources"}
          </div>
        </div>

        {resources.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M12 3 20 7v10l-8 4-8-4V7l8-4Z" />
                <path d="m4 7 8 4 8-4" />
                <path d="M12 11v10" />
              </svg>
            </div>

            <h2 className="mt-4 text-sm font-semibold text-slate-900">
              No cloud resources discovered yet
            </h2>

            <p className="mt-2 max-w-lg text-xs leading-5 text-slate-500">
              Resource discovery will populate this inventory after
              an AWS account is connected and a discovery scan has
              successfully completed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Resource
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Account
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Service
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Type
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Region
                  </th>

                  <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Resource ID
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {resources.map((resource) => (
                  <tr
                    key={resource.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <ServiceIcon service={resource.service} />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {resource.resourceName ??
                              resource.resourceId}
                          </p>

                          {resource.resourceArn ? (
                            <p className="mt-1 max-w-sm truncate font-mono text-[11px] text-slate-400">
                              {resource.resourceArn}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <p className="text-sm font-semibold text-slate-800">
                        {resource.accountName}
                      </p>

                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {resource.accountId}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {resource.service}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span className="text-sm text-slate-600">
                        {resource.resourceType}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <svg
                          className="h-4 w-4 text-slate-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <circle cx="12" cy="12" r="8" />
                          <path d="M4 12h16" />
                          <path d="M12 4c2.2 2.2 3.3 4.9 3.3 8s-1.1 5.8-3.3 8c-2.2-2.2-3.3-4.9-3.3-8S9.8 6.2 12 4Z" />
                        </svg>

                        {resource.region}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span className="block max-w-[220px] truncate rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-600">
                        {resource.resourceId}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

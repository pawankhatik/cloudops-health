"use client";

import { useMemo, useState } from "react";

import { listAwsResources } from "@/services/aws/resources";

type AwsResource = Awaited<
  ReturnType<typeof listAwsResources>
>[number];

type ResourcesPageProps = {
  initialResources: AwsResource[];
};

function getServiceClasses(service: string) {
  switch (service) {
    case "EC2":
      return "bg-orange-50 text-orange-700 ring-orange-200";

    case "S3":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "RDS":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

function truncateArn(arn: string | null) {
  if (!arn) return "—";

  if (arn.length <= 42) {
    return arn;
  }

  return `${arn.slice(0, 24)}...${arn.slice(-14)}`;
}

export default function ResourcesClient({
  initialResources,
}: ResourcesPageProps) {
  const [resources] = useState<AwsResource[]>(
    initialResources,
  );

  const [searchQuery, setSearchQuery] = useState("");

  const [accountFilter, setAccountFilter] =
    useState("ALL");

  const [serviceFilter, setServiceFilter] =
    useState("ALL");

  const [regionFilter, setRegionFilter] =
    useState("ALL");

  const accounts = useMemo(
    () =>
      Array.from(
        new Map(
          resources.map((resource) => [
            resource.awsAccountId,
            {
              id: resource.awsAccountId,
              name: resource.accountName,
              accountId: resource.accountId,
            },
          ]),
        ).values(),
      ),
    [resources],
  );

  const services = useMemo(
    () =>
      Array.from(
        new Set(
          resources.map(
            (resource) => resource.service,
          ),
        ),
      ).sort(),
    [resources],
  );

  const regions = useMemo(
    () =>
      Array.from(
        new Set(
          resources.map(
            (resource) => resource.region,
          ),
        ),
      ).sort(),
    [resources],
  );

  const filteredResources = useMemo(
    () =>
      resources.filter((resource) => {
        const normalizedSearch =
          searchQuery.trim().toLowerCase();

        const searchableText = [
          resource.resourceName,
          resource.resourceId,
          resource.resourceArn,
          resource.accountName,
          resource.service,
          resource.region,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const searchMatches =
          !normalizedSearch ||
          searchableText.includes(normalizedSearch);

        const accountMatches =
          accountFilter === "ALL" ||
          resource.awsAccountId === accountFilter;

        const serviceMatches =
          serviceFilter === "ALL" ||
          resource.service === serviceFilter;

        const regionMatches =
          regionFilter === "ALL" ||
          resource.region === regionFilter;

        return (
          searchMatches &&
          accountMatches &&
          serviceMatches &&
          regionMatches
        );
      }),
    [
      resources,
      searchQuery,
      accountFilter,
      serviceFilter,
      regionFilter,
    ],
  );

  const totalResources =
    filteredResources.length;

  const ec2Resources = filteredResources.filter(
    (resource) => resource.service === "EC2",
  ).length;

  const s3Resources = filteredResources.filter(
    (resource) => resource.service === "S3",
  ).length;

  const rdsResources = filteredResources.filter(
    (resource) => resource.service === "RDS",
  ).length;

  const hasFilters =
    searchQuery.trim() !== "" ||
    accountFilter !== "ALL" ||
    serviceFilter !== "ALL" ||
    regionFilter !== "ALL";

  function clearFilters() {
    setSearchQuery("");
    setAccountFilter("ALL");
    setServiceFilter("ALL");
    setRegionFilter("ALL");
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-600">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          Infrastructure Inventory
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Cloud Resources
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          View discovered AWS infrastructure across
          your connected accounts.
        </p>
      </div>

      {/* Search and Filters */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <label
            htmlFor="resource-search"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Search Resources
          </label>

          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="7"
                />

                <path
                  strokeLinecap="round"
                  d="m20 20-4-4"
                />
              </svg>
            </div>

            <input
              id="resource-search"
              type="search"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search by name, resource ID, ARN, account, service, or region..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute inset-y-0 right-3 flex items-center text-slate-400 transition hover:text-slate-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    d="M6 6l12 12M18 6 6 18"
                  />
                </svg>
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <div>
            <label
              htmlFor="account-filter"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              AWS Account
            </label>

            <select
              id="account-filter"
              value={accountFilter}
              onChange={(event) =>
                setAccountFilter(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">
                All AWS Accounts
              </option>

              {accounts.map((account) => (
                <option
                  key={account.id}
                  value={account.id}
                >
                  {account.name} · {account.accountId}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="service-filter"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Service
            </label>

            <select
              id="service-filter"
              value={serviceFilter}
              onChange={(event) =>
                setServiceFilter(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">
                All Services
              </option>

              {services.map((service) => (
                <option
                  key={service}
                  value={service}
                >
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="region-filter"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Region
            </label>

            <select
              id="region-filter"
              value={regionFilter}
              onChange={(event) =>
                setRegionFilter(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="ALL">
                All Regions
              </option>

              {regions.map((region) => (
                <option
                  key={region}
                  value={region}
                >
                  {region}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="h-10 shrink-0 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear Filters
          </button>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredResources.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {resources.length}
            </span>{" "}
            resources
          </p>
        </div>
      </section>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total Resources
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalResources}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Matching current filters
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            EC2
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {ec2Resources}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Compute instances
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            S3
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {s3Resources}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Storage buckets
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            RDS
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {rdsResources}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Database instances
          </p>
        </div>
      </div>

      {/* Resource Inventory */}
      <section>
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Resource Inventory
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Resources discovered during AWS infrastructure
            scans.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {filteredResources.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M4 12h16M4 17h16"
                  />
                </svg>
              </div>

              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                No matching resources
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Adjust your search or filters to view
                other resources.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] table-fixed text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200">
                    <th className="w-[21%] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Resource
                    </th>

                    <th className="w-[9%] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Service
                    </th>

                    <th className="w-[14%] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Type
                    </th>

                    <th className="w-[11%] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Region
                    </th>

                    <th className="w-[22%] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Resource ID
                    </th>

                    <th className="w-[23%] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      ARN
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredResources.map((resource) => (
                    <tr
                      key={resource.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {resource.resourceName ??
                            resource.resourceId}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {resource.accountName}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getServiceClasses(
                            resource.service,
                          )}`}
                        >
                          {resource.service}
                        </span>
                      </td>

                      <td className="truncate px-5 py-4 text-sm text-slate-700">
                        {resource.resourceType}
                      </td>

                      <td className="truncate px-5 py-4 text-sm text-slate-600">
                        {resource.region}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className="block truncate font-mono text-xs text-slate-600"
                          title={resource.resourceId}
                        >
                          {resource.resourceId}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {resource.resourceArn ? (
                          <div
                            className="group relative"
                            title={resource.resourceArn}
                          >
                            <span className="block truncate font-mono text-xs text-slate-500">
                              {truncateArn(
                                resource.resourceArn,
                              )}
                            </span>

                            <div className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 hidden w-max max-w-[520px] rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 shadow-xl group-hover:block">
                              <p className="break-all font-mono text-[11px] leading-relaxed text-white">
                                {resource.resourceArn}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

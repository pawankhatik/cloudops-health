
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { AwsResource } from "@/services/aws/resources";

type ResourcesClientProps = {
  initialResources: AwsResource[];
  initialAccount?: string;
};

export default function ResourcesClient({
  initialResources,
  initialAccount = "ALL",
}: ResourcesClientProps) {
  const [resources, setResources] =
    useState<AwsResource[]>(initialResources);
  const [selectedAccount, setSelectedAccount] =
    useState(initialAccount);
  const [selectedService, setSelectedService] =
    useState("ALL");
  const [selectedRegion, setSelectedRegion] =
    useState("ALL");
  const [search, setSearch] = useState("");
  const [refreshError, setRefreshError] = useState(false);

  const isAccountScoped = initialAccount !== "ALL";

  // Refresh resources automatically so completed scans appear
  // without requiring a manual page reload.
  useEffect(() => {
    const controller = new AbortController();

    const resourceUrl = isAccountScoped
      ? `/api/aws/resources?awsAccountId=${encodeURIComponent(initialAccount)}`
      : "/api/aws/resources";

    async function refreshResources() {
      try {
        const response = await fetch(resourceUrl, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Resource refresh failed: ${response.status}`,
          );
        }

        const data: { resources?: AwsResource[] } =
          await response.json();

        if (!Array.isArray(data.resources)) {
          throw new Error("Invalid resources response");
        }

        setResources(data.resources);
        setRefreshError(false);
      } catch {
        if (!controller.signal.aborted) {
          setRefreshError(true);
        }
      }
    }

    // Fetch immediately, then check for newly persisted resources
    // every five seconds.
    void refreshResources();

    const intervalId = window.setInterval(() => {
      void refreshResources();
    }, 5000);

    return () => {
      window.clearInterval(intervalId);
      controller.abort();
    };
  }, [initialAccount, isAccountScoped]);

  const accounts = useMemo(() => {
    const values = new Map<string, string>();

    for (const resource of resources) {
      values.set(
        resource.awsAccountId,
        resource.accountName,
      );
    }

    return Array.from(values.entries());
  }, [resources]);

  const services = useMemo(() => {
    return Array.from(
      new Set(resources.map((resource) => resource.service)),
    ).sort();
  }, [resources]);

  const regions = useMemo(() => {
    return Array.from(
      new Set(resources.map((resource) => resource.region)),
    ).sort();
  }, [resources]);

  const filteredResources = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return resources.filter((resource) => {
      const accountMatch =
        selectedAccount === "ALL" ||
        resource.awsAccountId === selectedAccount;

      const serviceMatch =
        selectedService === "ALL" ||
        resource.service === selectedService;

      const regionMatch =
        selectedRegion === "ALL" ||
        resource.region === selectedRegion;

      const searchMatch =
        !normalizedSearch ||
        [
          resource.accountName,
          resource.accountId,
          resource.service,
          resource.resourceType,
          resource.resourceId,
          resource.resourceName ?? "",
          resource.resourceArn ?? "",
          resource.region,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      return (
        accountMatch &&
        serviceMatch &&
        regionMatch &&
        searchMatch
      );
    });
  }, [
    resources,
    selectedAccount,
    selectedService,
    selectedRegion,
    search,
  ]);

  function clearFilters() {
    setSelectedAccount(
      isAccountScoped ? initialAccount : "ALL",
    );
    setSelectedService("ALL");
    setSelectedRegion("ALL");
    setSearch("");
  }

  return (
    <main className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">
            AWS Resources
          </h1>

          {isAccountScoped && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              Account Scoped
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-slate-500">
          {isAccountScoped
            ? "View discovered resources for this AWS account."
            : "View discovered AWS resources across all connected accounts."}
        </p>

        <p
          className="mt-1 text-xs text-slate-500"
          role="status"
          aria-live="polite"
        >
          {refreshError
            ? "Unable to refresh resources. Retrying automatically."
            : "Resource list refreshes automatically."}
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="resource-account"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Account
            </label>

            <select
              id="resource-account"
              value={selectedAccount}
              onChange={(event) =>
                setSelectedAccount(event.target.value)
              }
              disabled={isAccountScoped}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 disabled:bg-slate-50 disabled:text-slate-500"
            >
              {!isAccountScoped && (
                <option value="ALL">All accounts</option>
              )}

              {accounts.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="resource-service"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Service
            </label>

            <select
              id="resource-service"
              value={selectedService}
              onChange={(event) =>
                setSelectedService(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500"
            >
              <option value="ALL">All services</option>

              {services.map((service) => (
                <option key={service} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="resource-region"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Region
            </label>

            <select
              id="resource-region"
              value={selectedRegion}
              onChange={(event) =>
                setSelectedRegion(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500"
            >
              <option value="ALL">All regions</option>

              {regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="resource-search"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Search
            </label>

            <input
              id="resource-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search resources..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-500"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-900">
              {filteredResources.length}
            </span>{" "}
            resource
            {filteredResources.length === 1 ? "" : "s"}
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-slate-700 transition hover:text-slate-900"
          >
            Clear filters
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filteredResources.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-900">
              {isAccountScoped
                ? "No resources found for this AWS account."
                : "No AWS resources found."}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {isAccountScoped
                ? "Run a scan for this account to discover resources."
                : "Connect an AWS account and run a scan to discover resources."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    Resource
                  </th>

                  {!isAccountScoped && (
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Account
                    </th>
                  )}

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    Service
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    Type
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    Region
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    Last Seen
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredResources.map((resource) => (
                  <tr
                    key={resource.id}
                    className="text-sm transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/resources/${resource.id}`}
                        className="block"
                      >
                        <p className="font-medium text-slate-900 hover:text-blue-700">
                          {resource.resourceName ||
                            resource.resourceId}
                        </p>

                        <p className="mt-1 font-mono text-xs text-slate-500">
                          {resource.resourceId}
                        </p>
                      </Link>
                    </td>

                    {!isAccountScoped && (
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900">
                          {resource.accountName}
                        </p>

                        <p className="mt-1 font-mono text-xs text-slate-500">
                          {resource.accountId}
                        </p>
                      </td>
                    )}

                    <td className="px-6 py-4 text-slate-700">
                      {resource.service}
                    </td>

                    <td className="px-6 py-4 text-slate-700">
                      {resource.resourceType}
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                      {resource.region}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {resource.lastSeenAt
                        ? new Date(
                            resource.lastSeenAt,
                          ).toLocaleString()
                        : "Never"}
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

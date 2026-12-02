"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Scan = {
  id: string;
  accountName: string;
  accountId: string;
  scanType: string;
  status: string;
  resourcesDiscovered: number | null;
  errorMessage: string | null;
  startedAt: Date | string | null;
};

type ScanHistoryProps = {
  initialScans: Scan[];
  accountId?: string;
};

function formatDate(value: Date | string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getStatusClasses(status: string) {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "RUNNING":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "QUEUED":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    case "FAILED":
      return "bg-red-50 text-red-700 ring-red-200";

    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

export function ScanHistory({
  initialScans,
  accountId,
}: ScanHistoryProps) {
  const [scans, setScans] =
    useState<Scan[]>(initialScans);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const isAccountScoped =
    Boolean(accountId);

  const refreshScans = useCallback(async () => {
    try {
      setIsRefreshing(true);

      const query = accountId
        ? `?account=${encodeURIComponent(accountId)}`
        : "";

      const response = await fetch(
        `/api/aws/scans${query}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      if (Array.isArray(data.scans)) {
        setScans(data.scans);
      }
    } catch (error) {
      console.error(
        "Failed to refresh scan history",
        error,
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [accountId]);

  useEffect(() => {
    function handleScanStarted() {
      void refreshScans();
    }

    window.addEventListener(
      "aws-scan-started",
      handleScanStarted,
    );

    return () => {
      window.removeEventListener(
        "aws-scan-started",
        handleScanStarted,
      );
    };
  }, [refreshScans]);

  useEffect(() => {
    const hasActiveScan = scans.some(
      (scan) =>
        scan.status === "QUEUED" ||
        scan.status === "RUNNING",
    );

    if (!hasActiveScan) {
      return;
    }

    const interval = window.setInterval(() => {
      void refreshScans();
    }, 2000);

    return () => {
      window.clearInterval(interval);
    };
  }, [scans, refreshScans]);

  const totalScans = scans.length;

  const queuedScans = scans.filter(
    (scan) => scan.status === "QUEUED",
  ).length;

  const runningScans = scans.filter(
    (scan) => scan.status === "RUNNING",
  ).length;

  const completedScans = scans.filter(
    (scan) => scan.status === "COMPLETED",
  ).length;

  return (
    <>
      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total Scans
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalScans}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {isAccountScoped
              ? "Scans for this account"
              : "All recorded scans"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Queued
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {queuedScans}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Waiting to run
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Running
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {runningScans}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Currently processing
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Completed
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {completedScans}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Successfully completed
          </p>
        </div>
      </div>

      {/* Scan Activity */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Scan Activity
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              {isAccountScoped
                ? "Latest AWS discovery activity for this account"
                : "Latest AWS discovery activity"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isRefreshing ? (
              <span className="text-[11px] text-slate-400">
                Updating...
              </span>
            ) : null}

            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {totalScans}{" "}
              {totalScans === 1
                ? "scan"
                : "scans"}
            </span>
          </div>
        </div>

        {scans.length === 0 ? (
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
                  d="M12 8v4l2.5 2.5"
                />

                <circle
                  cx="12"
                  cy="12"
                  r="9"
                />
              </svg>
            </div>

            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No scans yet
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {isAccountScoped
                ? "Start an AWS infrastructure discovery scan for this account above."
                : "Start your first AWS infrastructure discovery scan above."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    AWS Account
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Scan Type
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Resources
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Started
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {scans.map((scan) => (
                  <tr
                    key={scan.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {scan.accountName}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {scan.accountId}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-700">
                        {scan.scanType ===
                        "RESOURCE_DISCOVERY"
                          ? "Resource Discovery"
                          : scan.scanType}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusClasses(
                          scan.status,
                        )}`}
                      >
                        {scan.status}
                      </span>

                      {scan.status ===
                        "FAILED" &&
                      scan.errorMessage ? (
                        <p className="mt-1 max-w-xs truncate text-xs text-red-500">
                          {scan.errorMessage}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-slate-900">
                        {scan.resourcesDiscovered ??
                          0}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                      {formatDate(
                        scan.startedAt,
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/scans/${scan.id}`}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        View Scan
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

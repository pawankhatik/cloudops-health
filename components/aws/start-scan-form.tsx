"use client";

import { useState } from "react";

type AwsAccount = {
  id: string;
  accountId: string;
  name: string;
  environment: string;
  defaultRegion: string | null;
};

type StartScanFormProps = {
  accounts: AwsAccount[];
};

export function StartScanForm({
  accounts,
}: StartScanFormProps) {
  const [awsAccountId, setAwsAccountId] = useState(
    accounts[0]?.id ?? "",
  );

  const [scanType, setScanType] = useState(
    "RESOURCE_DISCOVERY",
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedAccount = accounts.find(
    (account) => account.id === awsAccountId,
  );

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/aws/scans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          awsAccountId,
          scanType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ?? "Unable to start AWS scan",
        );
      }

      window.dispatchEvent(
        new CustomEvent("aws-scan-started", {
          detail: data.scan,
        }),
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to start AWS scan",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <p className="text-sm font-semibold text-slate-900">
          No AWS accounts available
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Add an AWS account before starting a scan.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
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
                d="M12 5v14m-7-7h14"
              />
            </svg>
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-slate-900">
              Start AWS Scan
            </h2>

            <p className="truncate text-xs text-slate-500">
              Discover infrastructure resources
            </p>
          </div>
        </div>

        <span className="hidden shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 sm:inline-flex">
          Resource Discovery
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-5"
      >
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          {/* AWS Account */}
          <div className="min-w-0">
            <label
              htmlFor="aws-account"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              AWS Account
            </label>

            <select
              id="aws-account"
              value={awsAccountId}
              onChange={(event) =>
                setAwsAccountId(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {accounts.map((account) => (
                <option
                  key={account.id}
                  value={account.id}
                >
                  {account.name} · {account.accountId}
                </option>
              ))}
            </select>

            {selectedAccount ? (
              <p className="mt-1.5 truncate text-[11px] text-slate-400">
                {selectedAccount.environment} ·{" "}
                {selectedAccount.defaultRegion ??
                  "Region not configured"}
              </p>
            ) : null}
          </div>

          {/* Scan Type */}
          <div className="min-w-0">
            <label
              htmlFor="scan-type"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Scan Type
            </label>

            <select
              id="scan-type"
              value={scanType}
              onChange={(event) =>
                setScanType(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="RESOURCE_DISCOVERY">
                Resource Discovery
              </option>
            </select>

            <p className="mt-1.5 text-[11px] text-slate-400">
              Finds supported AWS infrastructure resources.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={
              isSubmitting || !awsAccountId
            }
            className="h-10 shrink-0 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Starting..."
              : "Start Scan"}
          </button>
        </div>

        {error ? (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        ) : null}
      </form>
    </div>
  );
}

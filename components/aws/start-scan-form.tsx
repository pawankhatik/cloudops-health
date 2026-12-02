"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type AwsAccount = {
  id: string;
  accountId: string;
  name: string;
  environment: string;
  status: string;
};

type StartScanFormProps = {
  accounts: AwsAccount[];
  initialAccountId?: string;
};

export function StartScanForm({
  accounts,
  initialAccountId,
}: StartScanFormProps) {
  const router = useRouter();

  const [awsAccountId, setAwsAccountId] = useState(
    initialAccountId ?? accounts[0]?.id ?? "",
  );

  const [scanType, setScanType] = useState("FULL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError(null);

    if (!awsAccountId) {
      setError("Please select an AWS account.");
      return;
    }

    setLoading(true);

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
          data?.error || "Failed to start AWS scan.",
        );
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to start AWS scan.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
        <div>
          <label
            htmlFor="aws-account"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            AWS Account
          </label>

          <select
            id="aws-account"
            value={awsAccountId}
            onChange={(event) =>
              setAwsAccountId(event.target.value)
            }
            disabled={
              loading ||
              Boolean(initialAccountId) ||
              accounts.length === 0
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
          >
            {accounts.length === 0 ? (
              <option value="">
                No AWS accounts available
              </option>
            ) : (
              accounts.map((account) => (
                <option
                  key={account.id}
                  value={account.id}
                >
                  {account.name} ({account.accountId})
                </option>
              ))
            )}
          </select>

          {initialAccountId && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              Account selection is locked because this page
              is scoped to one AWS account.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="scan-type"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Scan Type
          </label>

          <select
            id="scan-type"
            value={scanType}
            onChange={(event) =>
              setScanType(event.target.value)
            }
            disabled={loading}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
          >
            <option value="FULL">
              Full Infrastructure
            </option>
            <option value="EC2">
              EC2
            </option>
            <option value="S3">
              S3
            </option>
            <option value="RDS">
              RDS
            </option>
            <option value="EKS">
              EKS
            </option>
          </select>
        </div>

        <button
          type="submit"
          disabled={
            loading ||
            !awsAccountId ||
            accounts.length === 0
          }
          className="inline-flex h-[42px] items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? "Starting..." : "Start Scan"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {accounts.length === 0 && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-700">
          Add an AWS account before starting a scan.
        </div>
      )}
    </form>
  );
}

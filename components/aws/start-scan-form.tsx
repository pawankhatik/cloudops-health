"use client";

import { useState } from "react";

type AwsAccount = {
  id: string;
  accountId: string;
  name: string;
  status: string;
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

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "/api/aws/scans",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            awsAccountId,
            scanType,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ?? "Failed to start scan",
        );
      }

      setMessage(
        `Scan ${data.scan.id} was queued successfully.`,
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to start scan",
      );
    } finally {
      setLoading(false);
    }
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-6">
        <p className="font-medium text-gray-900">
          No AWS accounts available
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Add an AWS account before starting a scan.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Start AWS Scan
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Queue a resource discovery scan for an AWS
          account.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 md:grid-cols-3"
      >
        <div>
          <label
            htmlFor="aws-account"
            className="block text-sm font-medium text-gray-700"
          >
            AWS Account
          </label>

          <select
            id="aws-account"
            value={awsAccountId}
            onChange={(event) =>
              setAwsAccountId(event.target.value)
            }
            className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            disabled={loading}
          >
            {accounts.map((account) => (
              <option
                key={account.id}
                value={account.id}
              >
                {account.name} ({account.accountId})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="scan-type"
            className="block text-sm font-medium text-gray-700"
          >
            Scan Type
          </label>

          <select
            id="scan-type"
            value={scanType}
            onChange={(event) =>
              setScanType(event.target.value)
            }
            className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            disabled={loading}
          >
            <option value="RESOURCE_DISCOVERY">
              Resource Discovery
            </option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading || !awsAccountId}
            className="w-full rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Starting..."
              : "Start Scan"}
          </button>
        </div>
      </form>

      {message ? (
        <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </p>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

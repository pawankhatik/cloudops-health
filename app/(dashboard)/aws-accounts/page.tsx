"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import AddAccountForm from "./add-account-form";

type AwsAccount = {
  id: string;
  accountId: string;
  name: string;
  environment: string;
  status: string;
  defaultRegion: string | null;
};

function statusStyles(status: string) {
  switch (status) {
    case "CONNECTED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
    case "PENDING":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
    case "ERROR":
    case "FAILED":
      return "bg-red-50 text-red-700 ring-1 ring-red-600/20";
    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-600/10";
  }
}

function environmentStyles(environment: string) {
  switch (environment.toUpperCase()) {
    case "PROD":
    case "PRODUCTION":
      return "bg-red-50 text-red-700";
    case "STAGE":
    case "STAGING":
      return "bg-purple-50 text-purple-700";
    case "DEV":
    case "DEVELOPMENT":
      return "bg-blue-50 text-blue-700";
    case "TEST":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function AccountIcon() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M4 19h16" />
        <path d="M5 19V9l7-5 7 5v10" />
        <path d="M9 19v-5h6v5" />
        <path d="M9 10h.01M15 10h.01" />
      </svg>
    </div>
  );
}

export default function AwsAccountsPage() {
  const [accounts, setAccounts] = useState<AwsAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [testingAccountId, setTestingAccountId] = useState<string | null>(
    null,
  );
  const [connectionMessage, setConnectionMessage] = useState("");

  async function loadAccounts() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/aws/accounts", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ?? "Failed to load AWS accounts.",
        );
        return;
      }

      setAccounts(data.accounts);
    } catch {
      setError(
        "Unable to connect to the Infranoro API.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadAccounts();
  }, []);

  function handleAccountCreated() {
    setShowAddForm(false);
    void loadAccounts();
  }

  async function testConnection(accountId: string) {
    setTestingAccountId(accountId);
    setConnectionMessage("");
    setError("");

    try {
      const response = await fetch(
        `/api/aws/accounts/${accountId}/test-connection`,
        {
          method: "POST",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ?? "AWS connection test failed.",
        );
        return;
      }

      setConnectionMessage(
        data.message ?? "AWS connection successful.",
      );

      await loadAccounts();
    } catch {
      setError(
        "Unable to test the AWS account connection.",
      );
    } finally {
      setTestingAccountId(null);
    }
  }

  const totalAccounts = accounts.length;

  const connectedAccounts = accounts.filter(
    (account) => account.status === "CONNECTED",
  ).length;

  const pendingAccounts = accounts.filter(
    (account) => account.status === "PENDING",
  ).length;

  const productionAccounts = accounts.filter((account) => {
    const environment = account.environment.toUpperCase();

    return (
      environment === "PROD" ||
      environment === "PRODUCTION"
    );
  }).length;

  return (
    <>
      <main className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Infrastructure
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-950">
              AWS Accounts
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage the AWS accounts connected to Infranoro and
              prepare them for infrastructure discovery and
              security assessments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-md"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            Add AWS Account
          </button>
        </div>

        {/* Success */}
        {connectionMessage ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
            <svg
              className="mt-0.5 h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 2.5 2.5L16 9" />
            </svg>

            <div>
              <p className="font-semibold">
                AWS connection successful
              </p>

              <p className="mt-1 text-xs text-emerald-600">
                {connectionMessage}
              </p>
            </div>
          </div>
        ) : null}

        {/* Error */}
        {error ? (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <svg
              className="mt-0.5 h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 3 21 19H3L12 3Z" />
              <path d="M12 9v4" />
              <path d="M12 16h.01" />
            </svg>

            <div>
              <p className="font-semibold">
                AWS connection failed
              </p>

              <p className="mt-1 text-xs text-red-600">
                {error}
              </p>
            </div>
          </div>
        ) : null}

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Accounts
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {totalAccounts}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Registered in Infranoro
                </p>
              </div>

              <AccountIcon />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Connected
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
                  {connectedAccounts}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Ready for operations
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="8" />
                  <path d="m8.5 12 2.2 2.2 4.8-5" />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Pending
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-amber-600">
                  {pendingAccounts}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Awaiting connection
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l2.5 2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Production
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {productionAccounts}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Production environments
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z" />
                  <path d="M12 8v4" />
                  <path d="M12 15h.01" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Account Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">
                Connected AWS Accounts
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                AWS accounts registered for Infranoro operations.
              </p>
            </div>

            {!isLoading ? (
              <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {totalAccounts}{" "}
                {totalAccounts === 1 ? "account" : "accounts"}
              </div>
            ) : null}
          </div>

          {isLoading ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <svg
                  className="h-6 w-6 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="8"
                    className="opacity-25"
                  />
                  <path d="M20 12a8 8 0 0 0-8-8" />
                </svg>
              </div>

              <p className="mt-4 text-sm font-semibold text-slate-800">
                Loading AWS accounts
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Retrieving account information from Infranoro.
              </p>
            </div>
          ) : accounts.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M4 19h16" />
                  <path d="M5 19V9l7-5 7 5v10" />
                  <path d="M9 19v-5h6v5" />
                </svg>
              </div>

              <h2 className="mt-4 text-sm font-semibold text-slate-900">
                No AWS accounts connected
              </h2>

              <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
                Add an AWS account to begin managing infrastructure,
                discovering resources, and running Infranoro assessments.
              </p>

              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Add your first account
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Account
                    </th>

                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      AWS Account ID
                    </th>

                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Environment
                    </th>

                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Status
                    </th>

                    <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Region
                    </th>

                    <th className="px-6 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {accounts.map((account) => {
                    const isTesting =
                      testingAccountId === account.id;

                    return (
                      <tr
                        key={account.id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <AccountIcon />

                            <div>
                              <Link
                                href={`/aws-accounts/${account.id}`}
                                className="text-sm font-semibold text-slate-800 transition hover:text-blue-600 hover:underline"
                              >
                                {account.name}
                              </Link>

                              <p className="mt-0.5 text-xs text-slate-400">
                                Infranoro managed account
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-600">
                            {account.accountId}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${environmentStyles(
                              account.environment,
                            )}`}
                          >
                            {account.environment}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles(
                              account.status,
                            )}`}
                          >
                            {account.status}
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
                              <circle
                                cx="12"
                                cy="12"
                                r="8"
                              />
                              <path d="M4 12h16" />
                              <path d="M12 4c2.2 2.2 3.3 4.9 3.3 8s-1.1 5.8-3.3 8c-2.2-2.2-3.3-4.9-3.3-8S9.8 6.2 12 4Z" />
                            </svg>

                            {account.defaultRegion ??
                              "Not configured"}
                          </div>
                        </td>

                        <td className="px-6 py-5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              void testConnection(account.id)
                            }
                            disabled={isTesting}
                            className="inline-flex min-w-[132px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isTesting ? (
                              <>
                                <svg
                                  className="h-3.5 w-3.5 animate-spin"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
                                  <circle
                                    cx="12"
                                    cy="12"
                                    r="8"
                                    className="opacity-25"
                                  />
                                  <path d="M20 12a8 8 0 0 0-8-8" />
                                </svg>

                                Testing...
                              </>
                            ) : (
                              "Test Connection"
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showAddForm ? (
        <AddAccountForm
          onCreated={handleAccountCreated}
          onCancel={() => setShowAddForm(false)}
        />
      ) : null}
    </>
  );
}

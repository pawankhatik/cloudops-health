"use client";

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

export default function AwsAccountsPage() {
  const [accounts, setAccounts] = useState<AwsAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  async function loadAccounts() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/aws/accounts");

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
        "Unable to connect to the CloudOps API.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  function handleAccountCreated() {
    setShowAddForm(false);
    loadAccounts();
  }

  return (
    <>
      <main className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">
              AWS Accounts
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage AWS accounts connected to CloudOps.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Add AWS Account
          </button>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="rounded-lg border border-gray-200 bg-white">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-sm text-gray-500">
              Loading AWS accounts...
            </div>
          ) : accounts.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <h2 className="text-lg font-medium">
                No AWS accounts
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Add an AWS account to start managing your
                cloud infrastructure.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Name
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Account ID
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Environment
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Status
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                      Region
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 bg-white">
                  {accounts.map((account) => (
                    <tr key={account.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                        {account.name}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {account.accountId}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {account.environment}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {account.status}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                        {account.defaultRegion ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showAddForm && (
        <AddAccountForm
          onCreated={handleAccountCreated}
          onCancel={() => setShowAddForm(false)}
        />
      )}
    </>
  );
}

"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

type EditAccountProps = {
  account: {
    id: string;
    accountId: string;
    name: string;
    environment: string;
    defaultRegion: string | null;
    roleArn: string;
    externalId: string | null;
  };
};

export default function EditAccount({
  account,
}: EditAccountProps) {
  const router = useRouter();

  const [name, setName] = useState(account.name);
  const [accountId, setAccountId] = useState(account.accountId);
  const [environment, setEnvironment] = useState(
    account.environment,
  );
  const [defaultRegion, setDefaultRegion] = useState(
    account.defaultRegion ?? "",
  );
  const [roleArn, setRoleArn] = useState(account.roleArn);
  const [externalId, setExternalId] = useState(
    account.externalId ?? "",
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `/api/aws/accounts/${account.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            accountId,
            environment,
            defaultRegion,
            roleArn,
            externalId,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ?? "Failed to update AWS account",
        );
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update AWS account",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setError("");

    try {
      const response = await fetch(
        `/api/aws/accounts/${account.id}/delete`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ?? "Failed to delete AWS account",
        );
      }

      router.push("/aws-accounts");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete AWS account",
      );

      setDeleting(false);
      setShowDeleteConfirmation(false);
    }
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Edit Account
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Update the AWS account connection configuration.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="account-name"
                className="text-sm font-medium text-slate-700"
              >
                Account Name
              </label>

              <input
                id="account-name"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="account-id"
                className="text-sm font-medium text-slate-700"
              >
                AWS Account ID
              </label>

              <input
                id="account-id"
                value={accountId}
                onChange={(event) =>
                  setAccountId(event.target.value)
                }
                maxLength={12}
                inputMode="numeric"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label
                htmlFor="environment"
                className="text-sm font-medium text-slate-700"
              >
                Environment
              </label>

              <select
                id="environment"
                value={environment}
                onChange={(event) =>
                  setEnvironment(event.target.value)
                }
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="DEV">DEV</option>
                <option value="TEST">TEST</option>
                <option value="STAGING">STAGING</option>
                <option value="PROD">PROD</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="default-region"
                className="text-sm font-medium text-slate-700"
              >
                Default Region
              </label>

              <input
                id="default-region"
                value={defaultRegion}
                onChange={(event) =>
                  setDefaultRegion(event.target.value)
                }
                placeholder="us-east-1"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="role-arn"
              className="text-sm font-medium text-slate-700"
            >
              IAM Role ARN
            </label>

            <input
              id="role-arn"
              value={roleArn}
              onChange={(event) =>
                setRoleArn(event.target.value)
              }
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />

            <p className="mt-1.5 text-xs text-slate-500">
              Example: arn:aws:iam::123456789012:role/CloudOpsRole
            </p>
          </div>

          <div>
            <label
              htmlFor="external-id"
              className="text-sm font-medium text-slate-700"
            >
              External ID
            </label>

            <input
              id="external-id"
              value={externalId}
              onChange={(event) =>
                setExternalId(event.target.value)
              }
              className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1.5 text-xs text-slate-500">
              Used by the production AWS AssumeRole integration.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || deleting}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-red-200 bg-red-50/50 p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-red-900">
              Delete AWS Account
            </h2>

            <p className="mt-1 max-w-2xl text-sm text-red-700">
              Permanently remove this AWS account and its
              discovered resources and scan history from
              Infranoro.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setShowDeleteConfirmation(true);
            }}
            disabled={deleting}
            className="shrink-0 rounded-xl border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Delete Account
          </button>
        </div>
      </section>

      {showDeleteConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-semibold text-slate-900">
              Delete AWS account?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              You are about to delete{" "}
              <span className="font-semibold text-slate-900">
                {account.name}
              </span>{" "}
              ({account.accountId}).
            </p>

            <p className="mt-2 text-sm leading-6 text-red-600">
              This will remove the account&apos;s discovered
              resources and scan history. This action cannot
              be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() =>
                  setShowDeleteConfirmation(false)
                }
                disabled={deleting}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting
                  ? "Deleting..."
                  : "Yes, Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

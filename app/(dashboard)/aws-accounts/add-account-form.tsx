"use client";

import { FormEvent, useState } from "react";

type AddAccountFormProps = {
  onCreated: () => void;
  onCancel: () => void;
};

export default function AddAccountForm({
  onCreated,
  onCancel,
}: AddAccountFormProps) {
  const [accountId, setAccountId] = useState("");
  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState("DEV");
  const [roleArn, setRoleArn] = useState("");
  const [externalId, setExternalId] = useState("");
  const [defaultRegion, setDefaultRegion] =
    useState("us-east-1");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/aws/accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accountId,
          name,
          environment,
          roleArn,
          externalId: externalId || undefined,
          defaultRegion: defaultRegion || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.details) {
          const messages = Object.values(
            data.details,
          ).flat();

          setError(messages.join(" "));
        } else {
          setError(
            data.error ?? "Failed to create AWS account.",
          );
        }

        return;
      }

      onCreated();
    } catch {
      setError(
        "Unable to connect to the CloudOps API.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Add AWS Account
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add AWS account metadata. AWS connectivity will
            be configured separately.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-6">
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="accountId"
                  className="block text-sm font-medium text-gray-700"
                >
                  AWS Account ID
                </label>

                <input
                  id="accountId"
                  name="accountId"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  value={accountId}
                  onChange={(event) =>
                    setAccountId(event.target.value)
                  }
                  placeholder="123456789012"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>

              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Account Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Production"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>

              <div>
                <label
                  htmlFor="environment"
                  className="block text-sm font-medium text-gray-700"
                >
                  Environment
                </label>

                <select
                  id="environment"
                  name="environment"
                  value={environment}
                  onChange={(event) =>
                    setEnvironment(event.target.value)
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black"
                >
                  <option value="DEV">Development</option>
                  <option value="TEST">Test</option>
                  <option value="STAGING">Staging</option>
                  <option value="PROD">Production</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="defaultRegion"
                  className="block text-sm font-medium text-gray-700"
                >
                  Default Region
                </label>

                <input
                  id="defaultRegion"
                  name="defaultRegion"
                  type="text"
                  value={defaultRegion}
                  onChange={(event) =>
                    setDefaultRegion(event.target.value)
                  }
                  placeholder="us-east-1"
                  className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="roleArn"
                className="block text-sm font-medium text-gray-700"
              >
                CloudOps IAM Role ARN
              </label>

              <input
                id="roleArn"
                name="roleArn"
                type="text"
                value={roleArn}
                onChange={(event) =>
                  setRoleArn(event.target.value)
                }
                placeholder="arn:aws:iam::123456789012:role/CloudOpsRole"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black"
              />

              <p className="mt-1 text-xs text-gray-500">
                This role will be used later for STS
                AssumeRole connectivity.
              </p>
            </div>

            <div>
              <label
                htmlFor="externalId"
                className="block text-sm font-medium text-gray-700"
              >
                External ID
              </label>

              <input
                id="externalId"
                name="externalId"
                type="text"
                value={externalId}
                onChange={(event) =>
                  setExternalId(event.target.value)
                }
                placeholder="Optional"
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black"
              />

              <p className="mt-1 text-xs text-gray-500">
                Optional value used by the AWS trust policy
                for STS AssumeRole.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : "Save AWS Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

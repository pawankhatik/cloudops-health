"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  identityProvider: string;
  lastLoginAt: string | null;
};

type EditUserProps = {
  user: User;
  currentUserId: string;
};

const roles = [
  "SUPER_ADMIN",
  "CLOUD_ADMIN",
  "DEVOPS_ENGINEER",
  "VIEWER",
];

const statuses = [
  "ACTIVE",
  "INACTIVE",
  "SUSPENDED",
];

export default function EditUser({
  user,
  currentUserId,
}: EditUserProps) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [status, setStatus] = useState(user.status);

  const [loading, setLoading] = useState(false);
  const [deactivating, setDeactivating] =
    useState(false);
  const [error, setError] = useState("");

  const isCurrentUser = user.id === currentUserId;

  function openModal() {
    setName(user.name);
    setRole(user.role);
    setStatus(user.status);
    setError("");
    setOpen(true);
  }

  function closeModal() {
    if (loading || deactivating) {
      return;
    }

    setOpen(false);
    setError("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/users/${user.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: trimmedName,
            role,
            status,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to update user",
        );
      }

      setOpen(false);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update user",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDeactivate() {
    const confirmed = window.confirm(
      `Deactivate ${user.name}? They will no longer be able to use the application.`,
    );

    if (!confirmed) {
      return;
    }

    setDeactivating(true);
    setError("");

    try {
      const response = await fetch(
        `/api/users/${user.id}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to deactivate user",
        );
      }

      setOpen(false);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to deactivate user",
      );
    } finally {
      setDeactivating(false);
    }
  }

  async function handleReactivate() {
    setDeactivating(true);
    setError("");

    try {
      const response = await fetch(
        `/api/users/${user.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: user.name,
            role: user.role,
            status: "ACTIVE",
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to reactivate user",
        );
      }

      setOpen(false);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to reactivate user",
      );
    } finally {
      setDeactivating(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="text-left font-medium text-blue-600 hover:text-blue-800 hover:underline"
      >
        {user.name}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Edit User
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage this user's access and role.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={
                  loading || deactivating
                }
                className="text-xl text-gray-400 hover:text-gray-600 disabled:opacity-50"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  maxLength={255}
                  required
                  disabled={
                    loading || deactivating
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>

                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="mt-1 w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-500"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Email is managed by the identity
                  provider.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Role
                </label>

                <select
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value)
                  }
                  disabled={
                    isCurrentUser ||
                    loading ||
                    deactivating
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                >
                  {roles.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>

                {isCurrentUser && (
                  <p className="mt-1 text-xs text-gray-400">
                    You cannot change your own role.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value)
                  }
                  disabled={
                    isCurrentUser ||
                    loading ||
                    deactivating
                  }
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-500 disabled:bg-gray-100"
                >
                  {statuses.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>

                {isCurrentUser && (
                  <p className="mt-1 text-xs text-gray-400">
                    You cannot change your own
                    status.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Identity Provider
                </label>

                <input
                  type="text"
                  value={user.identityProvider}
                  disabled
                  className="mt-1 w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Last Login
                </label>

                <input
                  type="text"
                  value={
                    user.lastLoginAt
                      ? new Date(
                          user.lastLoginAt,
                        ).toLocaleString()
                      : "Never"
                  }
                  disabled
                  className="mt-1 w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-500"
                />
              </div>

              {error && (
                <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between border-t pt-5">
                <div>
                  {!isCurrentUser &&
                    user.status ===
                      "ACTIVE" && (
                      <button
                        type="button"
                        onClick={
                          handleDeactivate
                        }
                        disabled={
                          loading ||
                          deactivating
                        }
                        className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        {deactivating
                          ? "Deactivating..."
                          : "Deactivate User"}
                      </button>
                    )}

                  {!isCurrentUser &&
                    user.status !==
                      "ACTIVE" && (
                      <button
                        type="button"
                        onClick={
                          handleReactivate
                        }
                        disabled={
                          loading ||
                          deactivating
                        }
                        className="rounded-md border border-green-300 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-50"
                      >
                        {deactivating
                          ? "Reactivating..."
                          : "Reactivate User"}
                      </button>
                    )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={
                      loading || deactivating
                    }
                    className="rounded-md border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      loading || deactivating
                    }
                    className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    {loading
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

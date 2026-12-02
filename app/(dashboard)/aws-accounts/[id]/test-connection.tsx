"use client";

import { useState } from "react";

type TestConnectionProps = {
  accountId: string;
};

export default function TestConnection({
  accountId,
}: TestConnectionProps) {
  const [isTesting, setIsTesting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleTestConnection() {
    setIsTesting(true);
    setMessage("");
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

      setMessage(
        data.developmentMode
          ? "Development connection verified successfully."
          : "AWS connection verified successfully.",
      );

      window.location.reload();
    } catch {
      setError(
        "Unable to connect to the Infranoro API.",
      );
    } finally {
      setIsTesting(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleTestConnection}
        disabled={isTesting}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isTesting ? "Testing..." : "Test Connection"}
      </button>

      {message && (
        <p className="text-right text-xs text-emerald-600">
          {message}
        </p>
      )}

      {error && (
        <p className="max-w-xs text-right text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

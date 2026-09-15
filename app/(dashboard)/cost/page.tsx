import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listCostRecords } from "@/services/costs/costs";

function formatCurrency(
  value: string | null,
  currency: string,
) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(`${value}T00:00:00`));
}

export default async function CostPage() {
  const user = await requirePermission(
    PERMISSIONS.COST_VIEW,
  );

  const costs = await listCostRecords(
    user.organizationId,
  );

  const totalUnblendedCost = costs.reduce(
    (total, cost) =>
      total + Number(cost.unblendedCost || 0),
    0,
  );

  const totalAmortizedCost = costs.reduce(
    (total, cost) =>
      total + Number(cost.amortizedCost || 0),
    0,
  );

  const currency = costs[0]?.currency ?? "USD";

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Cost
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          AWS cost records across connected accounts.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Cost Records
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {costs.length}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Unblended Cost
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(
              totalUnblendedCost.toString(),
              currency,
            )}
          </p>
        </div>

        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-500">
            Amortized Cost
          </p>

          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(
              totalAmortizedCost.toString(),
              currency,
            )}
          </p>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <div className="border-b px-6 py-4">
          <p className="text-sm font-medium">
            Cost History
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {costs.length} record
            {costs.length === 1 ? "" : "s"}
          </p>
        </div>

        {costs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-gray-900">
              No cost data yet
            </p>

            <p className="mt-2 text-sm text-gray-500">
              AWS cost data will appear here after cost
              synchronization is connected.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y">
              <thead>
                <tr className="text-left text-sm text-gray-500">
                  <th className="px-6 py-3 font-medium">
                    Date
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Account
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Service
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Region
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Unblended Cost
                  </th>

                  <th className="px-6 py-3 font-medium">
                    Amortized Cost
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {costs.map((cost) => (
                  <tr
                    key={cost.id}
                    className="text-sm"
                  >
                    <td className="px-6 py-4">
                      {formatDate(cost.date)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-medium">
                        {cost.accountName}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        {cost.accountId}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {cost.service}
                    </td>

                    <td className="px-6 py-4">
                      {cost.region ?? "—"}
                    </td>

                    <td className="px-6 py-4">
                      {formatCurrency(
                        cost.unblendedCost,
                        cost.currency,
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {formatCurrency(
                        cost.amortizedCost,
                        cost.currency,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

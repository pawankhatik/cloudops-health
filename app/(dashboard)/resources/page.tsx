import ResourcesClient from "./ResourcesClient";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsResources } from "@/services/aws/resources";

type ResourcesPageProps = {
  searchParams: Promise<{
    account?: string;
  }>;
};

export default async function ResourcesPage({
  searchParams,
}: ResourcesPageProps) {
  const user = await requirePermission(
    PERMISSIONS.RESOURCE_VIEW,
  );

  const params = await searchParams;
  const accountId = params.account?.trim() || undefined;

  const resources = await listAwsResources(
    user.organizationId,
    accountId,
  );

  return (
    <ResourcesClient
      initialResources={resources}
      initialAccount={accountId ?? "ALL"}
    />
  );
}

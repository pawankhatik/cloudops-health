import ResourcesClient from "./resources-client";

import { requirePermission } from "@/lib/auth/authorization";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { listAwsResources } from "@/services/aws/resources";

export default async function ResourcesPage() {
  const user = await requirePermission(
    PERMISSIONS.RESOURCE_VIEW,
  );

  const resources = await listAwsResources(
    user.organizationId,
  );

  return (
    <ResourcesClient initialResources={resources} />
  );
}

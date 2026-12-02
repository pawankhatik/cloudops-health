import "server-only";

import {
  completeAwsScan,
  failAwsScan,
  startAwsScan,
} from "@/services/aws/scans";

import { discoverAwsResources } from "@/services/aws/discovery";

import { persistAwsResources } from "@/services/aws/resources";

export async function executeAwsScan(
  organizationId: string,
  scanId: string,
  awsAccountId: string,
): Promise<void> {
  try {
    await startAwsScan(
      organizationId,
      scanId,
    );

    const discoveryResult =
      await discoverAwsResources(
        organizationId,
        awsAccountId,
      );

    const resources = discoveryResult.resources.map(
      (resource) => ({
        awsAccountId,
        scanId,
        region: resource.region,
        service: resource.service,
        resourceType: resource.resourceType,
        resourceId: resource.resourceId,
        resourceArn: resource.resourceArn,
        resourceName: resource.resourceName,
        metadata: resource.metadata,
      }),
    );

    const resourcesPersisted =
      await persistAwsResources(resources);

    await completeAwsScan(
      organizationId,
      scanId,
      resourcesPersisted,
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown AWS scan error";

    try {
      await failAwsScan(
        organizationId,
        scanId,
        message,
      );
    } catch (lifecycleError) {
      console.error(
        "Failed to mark AWS scan as FAILED",
        lifecycleError,
      );
    }

    throw error;
  }
}

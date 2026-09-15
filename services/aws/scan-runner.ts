import "server-only";

import { executeAwsScan } from "@/services/aws/scan-execution";

export async function runAwsScan(
  organizationId: string,
  scanId: string,
  awsAccountId: string,
): Promise<void> {
  await executeAwsScan(
    organizationId,
    scanId,
    awsAccountId,
  );
}

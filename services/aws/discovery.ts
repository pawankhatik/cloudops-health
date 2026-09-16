import "server-only";

import { sql } from "@/lib/db";
import { assumeAwsRole } from "@/services/aws/sts";
import { Ec2DiscoveryProvider } from "@/lib/aws/ec2-discovery";
import { discoverDevelopmentResources } from "@/lib/aws/dev-discovery";
import type { AwsResourceDiscoveryResult } from "@/lib/aws/resource-discovery";

type AwsAccountRow = {
  id: string;
  accountId: string;
  roleArn: string;
  externalId: string | null;
  defaultRegion: string | null;
};

const ec2Discovery = new Ec2DiscoveryProvider();

export async function discoverAwsResources(
  organizationId: string,
  awsAccountId: string,
): Promise<AwsResourceDiscoveryResult> {
  const accounts = await sql<AwsAccountRow[]>`
    SELECT
      id,
      account_id AS "accountId",
      role_arn AS "roleArn",
      external_id AS "externalId",
      default_region AS "defaultRegion"
    FROM aws_accounts
    WHERE id = ${awsAccountId}
      AND organization_id = ${organizationId}
    LIMIT 1
  `;

  const account = accounts[0];

  if (!account) {
    throw new Error("AWS account not found");
  }

  if (!account.defaultRegion) {
    throw new Error(
      "AWS account default region is not configured",
    );
  }

  if (process.env.NODE_ENV !== "production") {
    return discoverDevelopmentResources(
      account.accountId,
      account.defaultRegion,
    );
  }

  const credentials = await assumeAwsRole({
    roleArn: account.roleArn,
    externalId: account.externalId,
    sessionName: `cloudops-discovery-${account.id}`,
  });

  return ec2Discovery.discover({
    accessKeyId: credentials.accessKeyId,
    secretAccessKey: credentials.secretAccessKey,
    sessionToken: credentials.sessionToken,
    region: account.defaultRegion,
  });
}

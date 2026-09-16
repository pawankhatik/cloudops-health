import "server-only";

import type {
  AwsResourceDiscoveryResult,
  DiscoveredAwsResource,
} from "@/lib/aws/resource-discovery";

export function discoverDevelopmentResources(
  accountId: string,
  region: string,
): AwsResourceDiscoveryResult {
  const resources: DiscoveredAwsResource[] = [
    {
      region,
      service: "EC2",
      resourceType: "INSTANCE",
      resourceId: "i-dev-infranoro-001",
      resourceArn: `arn:aws:ec2:${region}:${accountId}:instance/i-dev-infranoro-001`,
      resourceName: "infranoro-dev-web-01",
      metadata: {
        instanceType: "t3.medium",
        state: "running",
        availabilityZone: `${region}a`,
        environment: "development",
      },
    },
    {
      region,
      service: "EC2",
      resourceType: "INSTANCE",
      resourceId: "i-dev-infranoro-002",
      resourceArn: `arn:aws:ec2:${region}:${accountId}:instance/i-dev-infranoro-002`,
      resourceName: "infranoro-dev-api-01",
      metadata: {
        instanceType: "t3.small",
        state: "running",
        availabilityZone: `${region}b`,
        environment: "development",
      },
    },
    {
      region,
      service: "S3",
      resourceType: "BUCKET",
      resourceId: "infranoro-dev-data",
      resourceArn: "arn:aws:s3:::infranoro-dev-data",
      resourceName: "infranoro-dev-data",
      metadata: {
        region,
        versioning: true,
        encryption: "AES256",
        environment: "development",
      },
    },
    {
      region,
      service: "RDS",
      resourceType: "DB_INSTANCE",
      resourceId: "infranoro-dev-postgres",
      resourceArn: `arn:aws:rds:${region}:${accountId}:db:infranoro-dev-postgres`,
      resourceName: "infranoro-dev-postgres",
      metadata: {
        engine: "postgres",
        instanceClass: "db.t3.medium",
        status: "available",
        multiAz: false,
        environment: "development",
      },
    },
  ];

  return {
    resources,
    discoveredAt: new Date(),
  };
}

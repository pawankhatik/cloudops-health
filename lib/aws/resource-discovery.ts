import "server-only";

export type AwsResourceDiscoveryInput = {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
  region: string;
};

export type DiscoveredAwsResource = {
  region: string;
  service: string;
  resourceType: string;
  resourceId: string;
  resourceArn: string | null;
  resourceName: string | null;
  metadata: Record<string, unknown>;
};

export type AwsResourceDiscoveryResult = {
  resources: DiscoveredAwsResource[];
  discoveredAt: Date;
};

export interface AwsResourceDiscoveryProvider {
  discover(
    input: AwsResourceDiscoveryInput,
  ): Promise<AwsResourceDiscoveryResult>;
}

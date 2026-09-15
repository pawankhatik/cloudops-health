import "server-only";

import {
  DescribeInstancesCommand,
  EC2Client,
} from "@aws-sdk/client-ec2";

import type {
  AwsResourceDiscoveryInput,
  AwsResourceDiscoveryProvider,
  AwsResourceDiscoveryResult,
  DiscoveredAwsResource,
} from "@/lib/aws/resource-discovery";

export class Ec2DiscoveryProvider
  implements AwsResourceDiscoveryProvider
{
  async discover(
    input: AwsResourceDiscoveryInput,
  ): Promise<AwsResourceDiscoveryResult> {
    const client = new EC2Client({
      region: input.region,
      credentials: {
        accessKeyId: input.accessKeyId,
        secretAccessKey: input.secretAccessKey,
        sessionToken: input.sessionToken,
      },
    });

    const resources: DiscoveredAwsResource[] = [];

    let nextToken: string | undefined;

    do {
      const response = await client.send(
        new DescribeInstancesCommand({
          NextToken: nextToken,
        }),
      );

      for (const reservation of response.Reservations ?? []) {
        for (const instance of reservation.Instances ?? []) {
          const instanceId = instance.InstanceId;

          if (!instanceId) {
            continue;
          }

          const nameTag = instance.Tags?.find(
            (tag) => tag.Key === "Name",
          );

          resources.push({
            region: input.region,
            service: "EC2",
            resourceType: "INSTANCE",
            resourceId: instanceId,
            resourceArn: null,
            resourceName: nameTag?.Value ?? null,
            metadata: {
              instanceType:
                instance.InstanceType ?? null,
              state:
                instance.State?.Name ?? null,
              availabilityZone:
                instance.Placement?.AvailabilityZone ??
                null,
              privateIpAddress:
                instance.PrivateIpAddress ?? null,
              publicIpAddress:
                instance.PublicIpAddress ?? null,
              vpcId:
                instance.VpcId ?? null,
              subnetId:
                instance.SubnetId ?? null,
            },
          });
        }
      }

      nextToken = response.NextToken;
    } while (nextToken);

    return {
      resources,
      discoveredAt: new Date(),
    };
  }
}

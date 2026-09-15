import "server-only";

import {
  AssumeRoleCommand,
  type Credentials,
} from "@aws-sdk/client-sts";

import { stsClient } from "@/lib/aws/sts";

type AssumeRoleInput = {
  roleArn: string;
  externalId?: string | null;
  sessionName: string;
};

export type AssumedRoleCredentials = {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
  expiration: Date;
};

export class AwsAssumeRoleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AwsAssumeRoleError";
  }
}

export async function assumeAwsRole(
  input: AssumeRoleInput,
): Promise<AssumedRoleCredentials> {
  try {
    const command = new AssumeRoleCommand({
      RoleArn: input.roleArn,
      RoleSessionName: input.sessionName,
      ...(input.externalId
        ? {
            ExternalId: input.externalId,
          }
        : {}),
    });

    const response = await stsClient.send(command);

    const credentials: Credentials | undefined =
      response.Credentials;

    if (
      !credentials?.AccessKeyId ||
      !credentials.SecretAccessKey ||
      !credentials.SessionToken ||
      !credentials.Expiration
    ) {
      throw new AwsAssumeRoleError(
        "AWS STS did not return complete temporary credentials.",
      );
    }

    return {
      accessKeyId: credentials.AccessKeyId,
      secretAccessKey: credentials.SecretAccessKey,
      sessionToken: credentials.SessionToken,
      expiration: credentials.Expiration,
    };
  } catch (error) {
    if (error instanceof AwsAssumeRoleError) {
      throw error;
    }

    console.error("AWS AssumeRole failed", error);

    throw new AwsAssumeRoleError(
      "Unable to assume the configured AWS IAM role.",
    );
  }
}

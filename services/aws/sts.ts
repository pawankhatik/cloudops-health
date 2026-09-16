import "server-only";

import { AssumeRoleCommand } from "@aws-sdk/client-sts";

import { stsClient } from "@/lib/aws/sts";

export class AwsAssumeRoleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AwsAssumeRoleError";
  }
}

type AssumeAwsRoleInput = {
  roleArn: string;
  externalId?: string | null;
  sessionName: string;
};

type TemporaryCredentials = {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
  expiration: Date | undefined;
};

export async function assumeAwsRole(
  input: AssumeAwsRoleInput,
): Promise<TemporaryCredentials> {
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

    if (
      !response.Credentials?.AccessKeyId ||
      !response.Credentials.SecretAccessKey ||
      !response.Credentials.SessionToken
    ) {
      throw new AwsAssumeRoleError(
        "AWS STS did not return temporary credentials.",
      );
    }

    return {
      accessKeyId: response.Credentials.AccessKeyId,
      secretAccessKey: response.Credentials.SecretAccessKey,
      sessionToken: response.Credentials.SessionToken,
      expiration: response.Credentials.Expiration,
    };
  } catch (error) {
    console.error("AWS AssumeRole failed:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message:
        error instanceof Error
          ? error.message
          : String(error),
    });

    if (error instanceof AwsAssumeRoleError) {
      throw error;
    }

    throw new AwsAssumeRoleError(
      error instanceof Error
        ? error.message
        : "Unable to assume the configured AWS IAM role.",
    );
  }
}

import "server-only";

import { sql } from "@/lib/db";
import { generateExternalId } from "@/lib/aws/external-id";

export class AwsAccountAlreadyExistsError extends Error {
  constructor(accountId: string) {
    super(
      `AWS account ${accountId} is already registered.`,
    );

    this.name = "AwsAccountAlreadyExistsError";
  }
}

export type AwsAccount = {
  id: string;
  organizationId: string;
  accountId: string;
  name: string;
  environment: string;
  status: string;
  roleArn: string;
  externalId: string | null;
  defaultRegion: string | null;
  lastConnectedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateAwsAccountInput = {
  organizationId: string;
  accountId: string;
  name: string;
  environment: string;
  roleArn: string;
  defaultRegion?: string;
};

export async function listAwsAccounts(
  organizationId: string,
): Promise<AwsAccount[]> {
  return sql<AwsAccount[]>`
    SELECT
      id,
      organization_id AS "organizationId",
      account_id AS "accountId",
      name,
      environment,
      status,
      role_arn AS "roleArn",
      external_id AS "externalId",
      default_region AS "defaultRegion",
      last_connected_at AS "lastConnectedAt",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM aws_accounts
    WHERE organization_id = ${organizationId}
    ORDER BY created_at DESC
  `;
}

export async function createAwsAccount(
  input: CreateAwsAccountInput,
): Promise<AwsAccount> {
  const externalId = generateExternalId();

  try {
    const [account] = await sql<AwsAccount[]>`
      INSERT INTO aws_accounts (
        organization_id,
        account_id,
        name,
        environment,
        role_arn,
        external_id,
        default_region
      )
      VALUES (
        ${input.organizationId},
        ${input.accountId},
        ${input.name},
        ${input.environment},
        ${input.roleArn},
        ${externalId},
        ${input.defaultRegion ?? null}
      )
      RETURNING
        id,
        organization_id AS "organizationId",
        account_id AS "accountId",
        name,
        environment,
        status,
        role_arn AS "roleArn",
        external_id AS "externalId",
        default_region AS "defaultRegion",
        last_connected_at AS "lastConnectedAt",
        created_at AS "createdAt",
        updated_at AS "updatedAt"
    `;

    return account;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505" &&
      "constraint_name" in error &&
      error.constraint_name ===
        "aws_accounts_organization_account_unique"
    ) {
      throw new AwsAccountAlreadyExistsError(
        input.accountId,
      );
    }

    throw error;
  }
}

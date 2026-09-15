import "server-only";

import { randomBytes } from "node:crypto";

export function generateExternalId(): string {
  return `cloudops-${randomBytes(32).toString("hex")}`;
}

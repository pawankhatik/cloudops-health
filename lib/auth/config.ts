import "server-only";

export const authConfig = {
  provider:
    process.env.NODE_ENV === "production"
      ? "microsoft-entra-id"
      : "development",

  session: {
    strategy: "jwt" as const,
  },
} as const;

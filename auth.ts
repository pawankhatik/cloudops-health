import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { findUserByDevelopmentIdentity } from "@/lib/auth/user";

const providers =
  process.env.NODE_ENV === "production"
    ? []
    : [
        Credentials({
          name: "Development Login",

          credentials: {
            userId: {
              label: "Development User",
              type: "text",
            },
          },

          async authorize(credentials) {
            const userId = credentials?.userId;

            if (typeof userId !== "string") {
              return null;
            }

            const user =
              await findUserByDevelopmentIdentity(userId);

            if (!user) {
              return null;
            }

            return {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
              organizationId: user.organizationId,
            };
          },
        }),
      ];

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers,

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.organizationId = user.organizationId;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";

        session.user.role =
          typeof token.role === "string"
            ? token.role
            : "";

        session.user.organizationId =
          typeof token.organizationId === "string"
            ? token.organizationId
            : "";
      }

      return session;
    },
  },
});

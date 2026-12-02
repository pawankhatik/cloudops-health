import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { findUserByDevelopmentIdentity } from "@/lib/auth/user";

const enableDevelopmentLogin =
  process.env.ENABLE_DEVELOPMENT_LOGIN === "true";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: enableDevelopmentLogin
    ? [
        Credentials({
          id: "credentials",
          name: "Development Login",

          credentials: {
            userId: {
              label: "User ID",
              type: "text",
            },
          },

          async authorize(credentials) {
            const userId =
              typeof credentials?.userId === "string"
                ? credentials.userId
                : "";

            if (!userId) {
              return null;
            }

            const user =
              await findUserByDevelopmentIdentity(
                userId,
              );

            if (!user) {
              return null;
            }

            return {
              id: user.id,
              organizationId: user.organizationId,
              email: user.email,
              name: user.name,
              role: user.role,
            };
          },
        }),
      ]
    : [],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({
      token,
      user,
      trigger,
      session,
    }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.organizationId =
          user.organizationId;
      }

      if (
        trigger === "update" &&
        session?.user?.name
      ) {
        token.name = session.user.name;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id =
          typeof token.id === "string"
            ? token.id
            : "";

        session.user.role =
          typeof token.role === "string"
            ? token.role
            : "";

        session.user.organizationId =
          typeof token.organizationId === "string"
            ? token.organizationId
            : "";

        if (typeof token.name === "string") {
          session.user.name = token.name;
        }
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  trustHost: true,
});

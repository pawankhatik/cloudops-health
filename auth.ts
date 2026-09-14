import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { DEV_USERS } from "@/lib/auth/dev-auth";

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

            const user = DEV_USERS.find(
              (devUser) => devUser.id === userId,
            );

            if (!user) {
              return null;
            }

            return {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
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
      }

      return session;
    },
  },
});

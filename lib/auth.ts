import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { findUserByEmail } from "./invoice-repo";
import { verifyPassword } from "./password";

declare module "next-auth" {
  interface Session {
    user: { id: number; orgId: number; name: string; email: string };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: number;
    orgId?: number;
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const user = await findUserByEmail(credentials.email);
        if (user === null || !verifyPassword(credentials.password, user.passwordHash)) return null;
        return { id: String(user.id), name: user.name, email: credentials.email.toLowerCase(), orgId: user.orgId };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.userId = Number(user.id);
        token.orgId = (user as unknown as { orgId: number }).orgId;
      }
      return token;
    },
    session({ session, token }) {
      session.user = {
        id: token.userId ?? 0,
        orgId: token.orgId ?? 0,
        name: token.name ?? "",
        email: token.email ?? "",
      };
      return session;
    },
  },
};

export type SessionUser = { id: number; orgId: number; name: string; email: string };

/** The signed-in user, or null. Never redirects, so layouts that wrap /login can use it. */
export async function currentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.orgId) return null;
  return session.user;
}

/** The signed-in user, or a redirect to the sign-in page. */
export async function requireUser(): Promise<SessionUser> {
  const user = await currentUser();
  if (user === null) redirect("/login");
  return user;
}

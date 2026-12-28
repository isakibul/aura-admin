import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { JWT } from "next-auth/jwt";

const API_URL =
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8081/api";

const ACCESS_TOKEN_TTL_MS = 14 * 60 * 1000;
const REFRESH_CACHE_TTL_MS = 10 * 1000;

const inFlightRefreshes = new Map<string, Promise<JWT>>();
const recentRefreshes = new Map<string, { token: JWT; expiresAt: number }>();

const pruneRecentRefreshes = () => {
  const now = Date.now();
  for (const [k, v] of recentRefreshes) {
    if (v.expiresAt <= now) {
      recentRefreshes.delete(k);
    }
  }
};

class AdminForbiddenError extends CredentialsSignin {
  code = "Admin access required";
}

class AuthServiceUnavailableError extends CredentialsSignin {
  code = "Unable to reach authentication server. Please try again.";
}

async function performRefreshToken(token: JWT): Promise<JWT> {
  try {
    const res = await fetch(`${API_URL}/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: token.refreshToken }),
    });

    if (!res.ok) {
      return { ...token, error: "RefreshAccessTokenError" };
    }

    const data = (await res.json()) as {
      accessToken: string;
      refreshToken: string;
    };

    const refreshed: JWT = {
      ...token,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessTokenExpires: Date.now() + ACCESS_TOKEN_TTL_MS,
      error: undefined,
    };

    if (token.refreshToken) {
      pruneRecentRefreshes();
      recentRefreshes.set(token.refreshToken, {
        token: refreshed,
        expiresAt: Date.now() + REFRESH_CACHE_TTL_MS,
      });
    }

    return refreshed;
  } catch {
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

async function refreshToken(token: JWT): Promise<JWT> {
  const key = token.refreshToken;
  if (!key) {
    return { ...token, error: "RefreshAccessTokenError" };
  }

  const cached = recentRefreshes.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.token;
  }

  const existing = inFlightRefreshes.get(key);
  if (existing) {
    return existing;
  }

  const promise = performRefreshToken(token).finally(() => {
    inFlightRefreshes.delete(key);
  });
  inFlightRefreshes.set(key, promise);

  return promise;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-nextgear-admin.session-token"
          : "nextgear-admin.session-token",
    },
    callbackUrl: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-nextgear-admin.callback-url"
          : "nextgear-admin.callback-url",
    },
    csrfToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Host-nextgear-admin.csrf-token"
          : "nextgear-admin.csrf-token",
    },
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        let loginRes: Response;
        try {
          loginRes = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
        } catch {
          throw new AuthServiceUnavailableError();
        }

        if (!loginRes.ok) {
          const err = (await loginRes.json().catch(() => ({}))) as {
            message?: string;
            details?: { message?: string };
          };
          const msg =
            err.details?.message || err.message || "Invalid credentials";
          if (loginRes.status >= 500 || loginRes.status === 429) {
            class AuthServerError extends CredentialsSignin {
              code = msg;
            }
            throw new AuthServerError();
          }
          return null;
        }

        const tokens = (await loginRes.json()) as {
          accessToken: string;
          refreshToken: string;
        };

        let verifyRes: Response;
        try {
          verifyRes = await fetch(`${API_URL}/auth/verify-token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accessToken: tokens.accessToken }),
          });
        } catch {
          throw new AuthServiceUnavailableError();
        }

        if (!verifyRes.ok) {
          return null;
        }

        const verified = (await verifyRes.json()) as {
          user: { id: string; name: string; email: string; role: string };
        };

        if (
          verified.user.role !== "DEMO_ADMIN" &&
          verified.user.role !== "ADMIN" &&
          verified.user.role !== "SUPERADMIN"
        ) {
          throw new AdminForbiddenError();
        }

        return {
          id: verified.user.id,
          name: verified.user.name,
          email: verified.user.email,
          role: verified.user.role,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          accessTokenExpires: Date.now() + ACCESS_TOKEN_TTL_MS,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: user.accessTokenExpires,
        };
      }

      if (Date.now() < token.accessTokenExpires) {
        return token;
      }

      return refreshToken(token);
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.id,
        name: token.name,
        email: token.email,
        role: token.role,
      };
      session.accessToken = token.accessToken;
      session.error = token.error;
      return session;
    },
  },
  events: {
    async signOut(message) {
      if ("token" in message && message.token?.refreshToken) {
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: message.token.refreshToken }),
        }).catch(() => {});
      }
    },
  },
});

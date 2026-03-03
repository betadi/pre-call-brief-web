import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { supabase } from "./supabase";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/calendar.readonly",
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;

        // Upsert user in Supabase
        await supabase.from("users").upsert(
          {
            id: token.sub,
            email: token.email,
            name: token.name,
            google_access_token: account.access_token,
            google_refresh_token: account.refresh_token,
            token_expires_at: new Date(
              (account.expires_at ?? 0) * 1000
            ).toISOString(),
          },
          { onConflict: "id" }
        );
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub!;
      (session as unknown as Record<string, unknown>).accessToken =
        token.accessToken as string;
      return session;
    },
  },
});

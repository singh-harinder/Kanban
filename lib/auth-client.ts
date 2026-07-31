import { usernameClient } from "better-auth/client/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAuthClient } from "better-auth/react";
import { auth } from "./auth";

export const { signIn, signUp, signOut, useSession, isUsernameAvailable } =
  createAuthClient({
    plugins: [nextCookies(), usernameClient()],
  });

export type Session = typeof auth.$Infer.Session;

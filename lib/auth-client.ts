import { usernameClient } from "better-auth/client/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAuthClient } from "better-auth/react";

export const { signIn, signUp, signOut, useSession, isUsernameAvailable } =
  createAuthClient({
    plugins: [nextCookies(), usernameClient()],
  });

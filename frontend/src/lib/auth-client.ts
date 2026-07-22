import { createAuthClient } from "better-auth/react";

const getBackendUrl = () => {
  if (typeof window === 'undefined') {
    return process.env.BACKEND_URL || "http://localhost:4000";
  }
  return ""; // Use relative path on client
};

export const authClient = createAuthClient({
  baseURL: getBackendUrl(),
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

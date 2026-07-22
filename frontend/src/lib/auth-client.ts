import { createAuthClient } from "better-auth/react";

const getBackendUrl = () => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
  return apiUrl.replace(/\/api\/v1\/?$/, "");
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

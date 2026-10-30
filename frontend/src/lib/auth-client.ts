import { createAuthClient } from "better-auth/react";

const getBackendUrl = () => {
  if (typeof window === 'undefined') {
    const isProd = process.env.NODE_ENV === 'production';
    const defaultBackend = isProd ? "https://device-spud-zodiac.ngrok-free.dev" : "http://localhost:4000";
    return process.env.BACKEND_URL || defaultBackend;
  }
  return ""; // Use relative path on client
};

export const authClient = createAuthClient({
  baseURL: getBackendUrl(),
  fetchOptions: {
    headers: {
      "ngrok-skip-browser-warning": "1",
    },
  },
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

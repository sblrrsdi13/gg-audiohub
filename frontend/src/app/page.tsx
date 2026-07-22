import { redirect } from "next/navigation";

export default function Home() {
  // Normally we would check auth status on the server here
  // But since we are using Better Auth with a custom backend,
  // the simplest approach for the root is to redirect to dashboard.
  // The dashboard layout or middleware will handle unauthenticated users.
  redirect("/dashboard");
}

import { Dashboard } from "@/components/admin/Dashboard";
import { LoginForm } from "@/components/admin/LoginForm";
import { isLoggedIn } from "@/lib/admin-auth";

/** The login is checked on the server, so visitors never receive the dashboard. */
export default async function AdminPage() {
  return (await isLoggedIn()) ? <Dashboard /> : <LoginForm />;
}

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/**
 * Checks if a user has administrative privileges: role "admin" or "owner".
 * Keep private.is_admin() in the database in step with this.
 */
export function checkIsAdmin(user: any): boolean {
  if (!user) return false;
  
  // Only app_metadata is trusted: users can edit their own user_metadata.
  const userRole = user.app_metadata?.role;

  return userRole === "admin" || userRole === "owner";
}

/** The main administrator, who approves access requests. Set by hand in Supabase. */
export function checkIsOwner(user: any): boolean {
  return user?.app_metadata?.role === "owner";
}

/**
 * Server-side utility to require admin access.
 * Returns the user if admin, otherwise throws an error or redirects.
 */
export async function requireAdmin(options: { shouldRedirect?: boolean; locale?: string } = {}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || !checkIsAdmin(user)) {
    if (options.shouldRedirect) {
      const locale = options.locale || "en";
      redirect(`/${locale}/auth/login?redirect=admin`);
    }
    throw new Error("Unauthorized: Admin access required.");
  }

  return user;
}

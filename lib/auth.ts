/**
 * Safe auth helper that works with or without Clerk configured.
 * Falls back to "demo-user-1" when Clerk is not set up.
 */
export async function getAuthUserId(): Promise<string> {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const hasClerk =
    clerkKey && clerkKey.startsWith("pk_") && !clerkKey.includes("your_clerk");

  if (hasClerk) {
    try {
      const { auth } = await import("@clerk/nextjs/server");
      const { userId } = await auth();
      return userId || "demo-user-1";
    } catch {
      return "demo-user-1";
    }
  }

  return "demo-user-1";
}

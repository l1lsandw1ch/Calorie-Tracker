import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Public routes don't require authentication
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/analyze-food(.*)",
  "/api/meals(.*)",
  "/api/settings(.*)",
  "/api/daily-summary(.*)",
  "/api/weekly-summary(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  // Protect dashboard routes (optional - app works without auth for demo)
  // Uncomment to require auth for dashboard:
  // if (!isPublicRoute(request)) {
  //   await auth.protect();
  // }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};

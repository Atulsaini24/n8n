import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Define routes that are PUBLIC
const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)', 
  '/sign-up(.*)',
  '/api/cron',       // Scheduled jobs
  '/api/execute',    // Execution engine
  '/api/webhook(.*)', // Workflow webhooks
  '/api/billing/webhook' // <--- NEW: Allow Stripe!
]);

export default clerkMiddleware(async (auth, req) => {
  // 1. If public, let it pass
  if (isPublicRoute(req)) {
    return; 
  }

  // 2. If protected, enforce login
  const { userId, redirectToSignIn } = await auth();
  
  if (!userId) {
    return redirectToSignIn();
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
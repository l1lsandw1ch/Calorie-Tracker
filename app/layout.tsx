import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NutriSnap - AI Calorie Tracker",
  description:
    "Snap a photo of your meal and instantly get detailed nutrition information powered by AI",
  keywords: ["calorie tracker", "nutrition", "food tracking", "AI", "diet"],
  authors: [{ name: "NutriSnap" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Dynamically wrap with ClerkProvider only when a valid key is configured
async function Providers({ children }: { children: React.ReactNode }) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const hasClerk =
    clerkKey && clerkKey.startsWith("pk_") && !clerkKey.includes("your_clerk");

  if (hasClerk) {
    // Dynamically import to avoid errors when key is not set
    const { ClerkProvider } = await import("@clerk/nextjs");
    return <ClerkProvider>{children}</ClerkProvider>;
  }

  // No-auth fallback for demo mode
  return <>{children}</>;
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

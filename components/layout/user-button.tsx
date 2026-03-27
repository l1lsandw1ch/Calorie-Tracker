"use client";

import { useEffect, useState } from "react";
import { UserCircle } from "lucide-react";

// Conditionally renders Clerk's UserButton or a placeholder
export function ConditionalUserButton({ afterSignOutUrl }: { afterSignOutUrl: string }) {
  const [isClerkEnabled, setIsClerkEnabled] = useState(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    setIsClerkEnabled(
      Boolean(key && key.startsWith("pk_") && !key.includes("your_clerk"))
    );
  }, []);

  if (!isClerkEnabled) {
    return (
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
        <UserCircle className="w-5 h-5 text-primary" />
      </div>
    );
  }

  // Dynamically render Clerk UserButton
  const ClerkUserButton = require("@clerk/nextjs").UserButton;
  return <ClerkUserButton afterSignOutUrl={afterSignOutUrl} />;
}

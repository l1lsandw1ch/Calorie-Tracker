import { Navbar } from "@/components/layout/nav";
import { Toaster } from "@/components/ui/toaster";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* Desktop: offset for sidebar. Mobile: offset for top + bottom bars */}
      <main className="md:pl-64 pt-14 md:pt-0 pb-20 md:pb-0 min-h-screen">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 md:py-8">
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  );
}

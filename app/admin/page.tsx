import type { Metadata } from "next";
import { Suspense } from "react";
import { isAdminAuthenticated } from "@/lib/security";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboard initialAuthenticated={authenticated} />;
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
            Loading admin panel...
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}


import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { ReviewsManager } from "@/components/admin/reviews-manager";
import { getReviews } from "@/lib/db/reviews";

export const metadata: Metadata = { title: "Customer Reviews & Screenshots" };
export const dynamic = "force-dynamic";

export default async function ReviewsAdminPage() {
  const reviews = getReviews({ includeInactive: true });

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight sm:text-3xl">
              Customer Reviews
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Manage testimonials and WhatsApp conversation screenshots.
            </p>
          </div>
        </div>
        <ReviewsManager initialReviews={reviews} />
      </div>
    </AdminShell>
  );
}

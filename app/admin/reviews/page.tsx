import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ReviewsManager } from "@/components/admin/reviews-manager";
import { getReviews } from "@/lib/db/reviews";

export const metadata: Metadata = { title: "Avis Clients & Captures · ODORA Admin" };
export const dynamic = "force-dynamic";

export default async function ReviewsAdminPage() {
  const reviews = getReviews({ includeInactive: true });

  return (
    <AdminShell>
      <div>
        <AdminPageHeader title="Avis clients" description="Gérez les témoignages et les captures des conversations WhatsApp." />
        <ReviewsManager initialReviews={reviews} />
      </div>
    </AdminShell>
  );
}

import { db } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.USE_DEMO_DATA === "true") {
    return Response.json({ status: "healthy", database: "preview-mode" });
  }

  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "healthy", database: "connected" });
  } catch (error) {
    console.error("Database health check failed", error);
    return Response.json({ status: "unhealthy", database: "disconnected" }, { status: 503 });
  }
}

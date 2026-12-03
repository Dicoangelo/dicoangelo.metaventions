import { isAdminRequest, adminUnauthorizedResponse } from "@/lib/admin-auth";
import { getFirestore } from "@/lib/firestore-server";

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return adminUnauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "20", 10) || 20));
  const tier = searchParams.get("tier");
  const starred = searchParams.get("starred");

  try {
    const snap = await getFirestore()
      .collection("jd_analyses")
      .orderBy("created_at", "desc")
      .get();

    let rows = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Array<Record<string, unknown>>;

    if (tier && ["strong", "moderate", "weak", "poor"].includes(tier)) {
      rows = rows.filter((row) => row.fit_tier === tier);
    }

    if (starred === "true") {
      rows = rows.filter((row) => row.is_starred === true);
    }

    const total = rows.length;
    const offset = (page - 1) * limit;
    const paginated = rows.slice(offset, offset + limit);

    return new Response(
      JSON.stringify({
        analyses: paginated,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Failed to fetch analyses:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch analyses" }),
      { status: 500, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
    );
  }
}

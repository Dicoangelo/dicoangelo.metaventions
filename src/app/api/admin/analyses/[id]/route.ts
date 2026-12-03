import { isAdminRequest, adminUnauthorizedResponse } from "@/lib/admin-auth";
import { getFirestore } from "@/lib/firestore-server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  if (!(await isAdminRequest(request))) return adminUnauthorizedResponse();

  const { id } = await context.params;

  try {
    const snap = await getFirestore().collection("jd_analyses").doc(id).get();
    if (!snap.exists) {
      return new Response(
        JSON.stringify({ error: "Analysis not found" }),
        { status: 404, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
      );
    }

    return new Response(JSON.stringify({ id: snap.id, ...snap.data() }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Failed to read analysis:", error);
    return new Response(
      JSON.stringify({ error: "Analysis not found" }),
      { status: 404, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminRequest(request))) return adminUnauthorizedResponse();

  const { id } = await context.params;

  try {
    const updates = await request.json();

    const allowedFields = ["admin_notes", "is_starred", "jd_title", "company_name"];
    const sanitizedUpdates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (field in updates) {
        sanitizedUpdates[field] = updates[field];
      }
    }

    if (Object.keys(sanitizedUpdates).length === 0) {
      return new Response(
        JSON.stringify({ error: "No valid fields to update" }),
        { status: 400, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
      );
    }

    const ref = getFirestore().collection("jd_analyses").doc(id);
    const existing = await ref.get();
    if (!existing.exists) {
      return new Response(
        JSON.stringify({ error: "Analysis not found" }),
        { status: 404, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
      );
    }

    await ref.set(sanitizedUpdates, { merge: true });
    const updated = await ref.get();

    return new Response(JSON.stringify({ id: updated.id, ...updated.data() }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("PATCH error:", error);
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      { status: 400, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!(await isAdminRequest(request))) return adminUnauthorizedResponse();

  const { id } = await context.params;

  try {
    await getFirestore().collection("jd_analyses").doc(id).delete();
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Failed to delete analysis:", error);
    return new Response(
      JSON.stringify({ error: "Failed to delete analysis" }),
      { status: 500, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
    );
  }
}

import { isAdminRequest, adminUnauthorizedResponse } from "@/lib/admin-auth";
import { getFirestore } from "@/lib/firestore-server";

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return adminUnauthorizedResponse();

  const db = getFirestore();

  let skillGaps: Array<Record<string, unknown>> = [];
  try {
    const gapsSnap = await db
      .collection("skill_gap_analytics")
      .orderBy("gap_count", "desc")
      .limit(20)
      .get();
    skillGaps = gapsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (gapsError) {
    console.error("Failed to fetch skill gaps:", gapsError);
  }

  let analyses: Array<{ fit_tier?: string; fit_score?: number; created_at?: string }> = [];
  try {
    const analysesSnap = await db.collection("jd_analyses").get();
    analyses = analysesSnap.docs.map((doc) => {
      const d = doc.data();
      return {
        fit_tier: typeof d.fit_tier === "string" ? d.fit_tier : undefined,
        fit_score: typeof d.fit_score === "number" ? d.fit_score : undefined,
        created_at: typeof d.created_at === "string" ? d.created_at : undefined,
      };
    });
  } catch (analysesError) {
    console.error("Failed to fetch analyses for stats:", analysesError);
  }

  const totalAnalyses = analyses.length;
  const avgScore = analyses.length
    ? analyses.reduce((sum, a) => sum + (a.fit_score || 0), 0) / analyses.length
    : 0;

  const tierCounts = {
    strong: 0,
    moderate: 0,
    weak: 0,
    poor: 0,
  };

  analyses.forEach((a) => {
    if (a.fit_tier && a.fit_tier in tierCounts) {
      tierCounts[a.fit_tier as keyof typeof tierCounts]++;
    }
  });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const analysesOverTime = analyses
    .filter((a) => a.created_at && new Date(a.created_at) >= thirtyDaysAgo)
    .reduce(
      (acc, a) => {
        const date = new Date(a.created_at!).toISOString().split("T")[0];
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

  return new Response(
    JSON.stringify({
      skillGaps,
      summary: {
        totalAnalyses,
        avgScore: Math.round(avgScore * 10) / 10,
        tierCounts,
      },
      analysesOverTime,
    }),
    { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } }
  );
}

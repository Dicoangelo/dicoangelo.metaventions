import Anthropic from "@anthropic-ai/sdk";
import { randomUUID } from "node:crypto";
import { getFirestoreIfConfigured } from "@/lib/firestore-server";
import { jdAnalyzerRateLimit, getClientIdentifier, createRateLimitHeaders } from "@/lib/ratelimit";
import { jdAnalyzerSchema, validateRequest } from "@/lib/schemas";
import { PROFESSIONAL_PROFILE_CONTEXT } from "@/lib/professional-profile";

// JD Analyzer also runs on DeepSeek V4 Pro via the Anthropic-compat
// endpoint, same as the chat route. Falls back to V4 Flash on errors.
// Migrated off Anthropic for cost (Sonnet 4.6 was ~$3/$15 per 1M tokens
// and JD analyses are 3-5K tokens each — adds up fast).
const deepseek = new Anthropic({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com/anthropic",
});

const JD_MODEL = process.env.DEEPSEEK_JD_MODEL || "deepseek-v4-pro";
const JD_FALLBACK_MODEL = process.env.DEEPSEEK_FALLBACK_MODEL || "deepseek-v4-flash";

interface JDAnalysisAssessment {
  summary: string;
  strengths: Array<{
    skill: string;
    evidence: string;
    match_score: number;
  }>;
  gaps: Array<{
    requirement: string;
    reality: string;
    severity: "high" | "medium" | "low";
  }>;
  recommendations: string[];
  fit_score: number;
  fit_tier: "strong" | "moderate" | "weak" | "poor";
}

/**
 * Clean markdown code blocks and other LLM-generated noise from a JSON
 * response. Tolerates leading prose, trailing commentary, and trailing
 * commas inside arrays/objects (a common DeepSeek V4 emission).
 */
function cleanJsonResponse(response: string): string {
  let cleaned = response.trim();

  // Strip markdown code fences if present.
  if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
  else if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
  if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
  cleaned = cleaned.trim();

  // If there's any leading prose before the first {, drop it. Same for
  // any trailing prose after the last matching }.
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace > 0) cleaned = cleaned.slice(firstBrace);
  if (lastBrace > -1 && lastBrace < cleaned.length - 1) {
    cleaned = cleaned.slice(0, lastBrace + 1);
  }

  // Remove trailing commas before } or ] — strict JSON forbids these
  // but LLMs emit them all the time.
  cleaned = cleaned.replace(/,(\s*[}\]])/g, "$1");

  return cleaned.trim();
}

const BRUTALLY_HONEST_PROMPT = `Assess how well Dico Angelo's verified experience matches the supplied job description. Be specific, evidence-based, and candid.

${PROFESSIONAL_PROFILE_CONTEXT}

## Assessment rules
- Use only the verified career profile above for facts about Dico. Do not supplement it from memory, older portfolio material, or claims in the job description. Every strength must cite a concrete profile fact. Distinguish adjacent experience from a directly demonstrated requirement.
- Do not inflate tenure, scope, savings, technical fluency, credentials, or personal contribution to team results. Do not infer completed outcomes from current-role responsibilities.
- AI-directed development demonstrates workflow design, implementation with AI tools, testing, and deployment. It is not evidence of unaided programming fluency, senior software engineering experience, ML model training, or production on-call responsibilities.
- Explain meaningful gaps in plain language and recommend practical next steps. Do not automatically award a strong fit because a job mentions AI, Python, or operations.
- Every gap must map to an explicit requirement in the supplied job description. Do not invent requirements for coding, quota responsibility, research validation, or measured outcomes when the job does not ask for them. An empty gaps array is valid. Describe missing evidence as not established, rather than claiming the candidate lacks the skill.
- Keep the assessment focused on the job. Do not discuss the withdrawn research paper unless the job explicitly requires validated research of that kind. Mention AI-assisted development only when relevant to a stated requirement.
- Never reproduce private source text, internal employer information, or personal addresses.
- A fit score is an indicative assessment of documented overlap, not a hiring prediction. Use 85-100 for strong documented alignment, 70-84 for substantial alignment with manageable gaps, 50-69 for adjacent experience with material gaps, and below 50 for limited alignment.

Return valid JSON only, using this structure:
{
  "summary": "Brief assessment with relevant context and limitations",
  "strengths": [{"skill": "Relevant requirement", "evidence": "Concrete supported experience", "match_score": 0}],
  "gaps": [{"requirement": "Job requirement", "reality": "What is and is not established", "severity": "high|medium|low"}],
  "recommendations": ["Practical recommendation"],
  "fit_score": 0,
  "fit_tier": "strong|moderate|weak|poor"
}
`;

export async function POST(request: Request) {
  try {
    // Rate limiting check
    const identifier = getClientIdentifier(request.headers);
    const { success, limit, remaining, reset } = await jdAnalyzerRateLimit.limit(identifier);

    if (!success) {
      return new Response(
        JSON.stringify({
          error: "Rate limit exceeded. Please wait a moment before trying again."
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            ...createRateLimitHeaders(limit, remaining, reset),
          },
        }
      );
    }

    const body = await request.json();

    // Validate request body
    const validation = validateRequest(jdAnalyzerSchema, body);
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const { jd_text, session_id } = validation.data;

    // Extract JD title and company if possible (heuristic)
    const titleMatch = jd_text.match(/^(?:job\s+title|position|role)[:\s]*(.+?)(?:\n|$)/im);
    const companyMatch = jd_text.match(/(?:company|employer|at)[:\s]*(.+?)(?:\n|$)/im);
    const jd_title = titleMatch?.[1]?.trim() || extractFirstLine(jd_text);
    const company_name = companyMatch?.[1]?.trim() || null;

    // Build the analysis prompt
    // The reviewed profile in the system prompt is the sole source for
    // candidate claims. Historical retrieval contains superseded resumes.
    const analysisPrompt = `## Job Description to Analyze (requirements, not candidate facts):
${jd_text}

Compare these requirements with the verified profile in your system instructions. Return the specified JSON assessment.`;

    // Collect the full response before sending to avoid partial/empty stream errors
    let fullResponse = "";
    let modelUsed: string = JD_MODEL;

    const baseRequest = {
      max_tokens: 3000,
      temperature: 0.2,
      // Thinking is OFF by default for JD analysis — V4's chain-of-thought
      // makes structured JSON output less deterministic. The brutally-
      // honest prompt itself is structured enough to drive the assessment.
      // Set DEEPSEEK_JD_THINKING=on to opt back in if needed.
      ...(process.env.DEEPSEEK_JD_THINKING === "on"
        ? {}
        : { thinking: { type: "disabled" as const } }),
      system: BRUTALLY_HONEST_PROMPT,
      messages: [{ role: "user" as const, content: analysisPrompt }],
    };

    async function runStream(model: string) {
      const stream = await deepseek.messages.stream({ model, ...baseRequest });
      let collected = "";
      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          collected += event.delta.text;
        }
      }
      return collected;
    }

    try {
      fullResponse = await runStream(JD_MODEL);
    } catch (primaryErr) {
      console.warn("[analyze-jd] primary model failed, falling back to", JD_FALLBACK_MODEL, primaryErr);
      try {
        modelUsed = JD_FALLBACK_MODEL;
        fullResponse = await runStream(JD_FALLBACK_MODEL);
      } catch (apiError) {
        console.error("DeepSeek API error (both Pro and Flash failed):", apiError);
        return new Response(
          JSON.stringify({ error: "AI analysis service temporarily unavailable. Please try again." }),
          { status: 502, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    // Parse the completed response
    let assessment: JDAnalysisAssessment;
    const db = getFirestoreIfConfigured();
    try {
      const cleanedResponse = cleanJsonResponse(fullResponse);
      assessment = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error("Failed to parse analysis response:", parseError);
      if (db) {
        const failedId = randomUUID();
        await db.collection("jd_analyses").doc(failedId).set({
          id: failedId,
          jd_raw_text: jd_text,
          jd_title,
          company_name,
          assessment: { raw_response: fullResponse, parse_error: true },
          model_used: modelUsed,
          session_id: session_id || null,
          is_starred: false,
          admin_notes: null,
          created_at: new Date().toISOString(),
        }).catch((err) => console.error("Failed to record parse error:", err));
      }
      return new Response(
        JSON.stringify({ error: "Failed to parse analysis. Please try again." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Store in Firestore
    if (db) {
      try {
        const analysisId = randomUUID();
        await db.collection("jd_analyses").doc(analysisId).set({
          id: analysisId,
          jd_raw_text: jd_text,
          jd_title,
          company_name,
          fit_score: assessment.fit_score,
          fit_tier: assessment.fit_tier,
          assessment,
          model_used: modelUsed,
          session_id: session_id || null,
          is_starred: false,
          admin_notes: null,
          created_at: new Date().toISOString(),
        });
      } catch (dbError) {
        console.error("Failed to store analysis:", dbError);
      }
    }

    // Update skill gap analytics
    await updateSkillGapAnalytics(assessment.gaps);

    return new Response(
      JSON.stringify(assessment),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("JD Analysis API error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to analyze job description" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

function extractFirstLine(text: string): string {
  const firstLine = text.trim().split("\n")[0];
  return firstLine.length > 100 ? firstLine.substring(0, 100) + "..." : firstLine;
}

async function updateSkillGapAnalytics(
  gaps: Array<{ requirement: string; reality: string; severity: string }>
): Promise<void> {
  const db = getFirestoreIfConfigured();
  if (!db) return;

  const col = db.collection("skill_gap_analytics");
  const now = new Date().toISOString();

  for (const gap of gaps) {
    const skillName = gap.requirement
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .substring(0, 100);

    if (!skillName) continue;

    try {
      const snap = await col.where("skill_name", "==", skillName).limit(1).get();
      if (!snap.empty) {
        const doc = snap.docs[0];
        const existing = doc.data();
        await doc.ref.set(
          {
            gap_count: Number(existing.gap_count || 0) + 1,
            total_occurrences: Number(existing.total_occurrences || 0) + 1,
            last_seen: now,
          },
          { merge: true }
        );
      } else {
        const id = randomUUID();
        await col.doc(id).set({
          id,
          skill_name: skillName,
          gap_count: 1,
          total_occurrences: 1,
          last_seen: now,
        });
      }
    } catch (err) {
      console.error("Failed to update skill gap analytics:", err);
    }
  }
}

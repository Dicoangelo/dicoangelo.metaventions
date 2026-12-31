import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  description: "Compare a job description with Dico Angelo's experience using the AI-assisted job description analyzer in his full portfolio.",
  openGraph: {
    title: "Job Description Analyzer | Dico Angelo",
    description: "Compare a job description with Dico Angelo's experience using the AI-assisted job description analyzer in his full portfolio.",
    type: "website",
    siteName: "Dico Angelo",
    locale: "en_CA",
  },
  twitter: {
    card: "summary_large_image",
    title: "Job Description Analyzer | Dico Angelo",
    description: "Compare a job description with Dico Angelo's experience using the AI-assisted job description analyzer in his full portfolio.",
  },
};

export default function AnalyzePage() {
  redirect("/full#analyze");
}

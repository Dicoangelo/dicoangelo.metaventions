import { SITE_URL } from "./site-url";

/** Serialize JSON-LD safely for inline <script> tags. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const HOME_TITLE = "Dico Angelo | Revenue Technology, AI Research & Metaventions AI";
export const HOME_DESCRIPTION =
  "Dico Angelo is a Toronto revenue technology and GTM operator, founder of Metaventions AI, and co-author of a NeurIPS 2026 LP4FM workshop poster on sentence-length dispersion.";

const PERSON_ID = `${SITE_URL}/#person`;

export const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/#profilepage`,
  url: `${SITE_URL}/`,
  name: "Dico Angelo",
  inLanguage: "en-CA",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  mainEntity: {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Dico Angelo",
    alternateName: ["Dicoangelo", "Dicorose Angelo"],
    url: `${SITE_URL}/`,
    jobTitle: "Revenue Technology & GTM Operations",
    description:
      "Toronto-based revenue technology and GTM operator, founder of Metaventions AI, and co-author of an accepted NeurIPS 2026 LP4FM workshop poster.",
    homeLocation: { "@type": "Place", name: "Toronto, Canada" },
    identifier: {
      "@type": "PropertyValue",
      propertyID: "ORCID",
      value: "0009-0001-6291-7311",
      url: "https://orcid.org/0009-0001-6291-7311",
    },
    affiliation: {
      "@type": "Organization",
      "@id": "https://www.metaventionsai.com/#organization",
      name: "Metaventions AI",
      url: "https://www.metaventionsai.com/",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "University of Windsor, Odette School of Business",
    },
    knowsAbout: [
      "Revenue Technology",
      "GTM Operations",
      "AI Operations",
      "LLM Evaluation",
      "Multi-Agent Systems",
      "Formal Verification",
      "qLDPC Decoding",
    ],
    sameAs: [
      "https://www.linkedin.com/in/dico-angelo/",
      "https://x.com/dicoangelo",
      "https://github.com/Dicoangelo",
      "https://openreview.net/profile?id=~Dico_Angelo1",
      "https://orcid.org/0009-0001-6291-7311",
      "https://scholar.google.com/citations?user=zT3WqY8AAAAJ",
      "https://arxiv.org/abs/2612.42842",
      "https://arxiv.org/abs/2612.47360",
    ],
  },
};

export const lp4fmArticleJsonLd = {
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  "@id": "https://burstiness-research.metaventionsai.com/#paper",
  headline: "Can Prompting Reliably Close the Sentence-Length Dispersion Gap?",
  name: "Can Prompting Reliably Close the Sentence-Length Dispersion Gap?",
  url: "https://burstiness-research.metaventionsai.com/paper",
  author: [
    { "@type": "Person", name: "Vittoria Lanzo" },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Dico Angelo",
      url: `${SITE_URL}/`,
    },
  ],
  contributor: { "@id": PERSON_ID },
  isPartOf: {
    "@type": "Event",
    name: "NeurIPS 2026 Workshop on Linguistic Principles for Foundation Models (LP4FM)",
    location: { "@type": "Place", name: "ICC Sydney" },
  },
  sameAs: ["https://openreview.net/forum?id=1E20ig92Zi"],
  about: ["sentence-length dispersion", "burstiness", "prompting", "large language models"],
};

/**
 * Verified profile URLs for <link rel="me">. Kept in sync with the Person sameAs list
 * (arXiv abstract pages are papers, not profiles, so they are not rel="me" targets).
 */
export const PROFILE_ME_LINKS = [
  "https://www.linkedin.com/in/dico-angelo/",
  "https://x.com/dicoangelo",
  "https://github.com/Dicoangelo",
  "https://openreview.net/profile?id=~Dico_Angelo1",
  "https://orcid.org/0009-0001-6291-7311",
  "https://scholar.google.com/citations?user=zT3WqY8AAAAJ",
] as const;
